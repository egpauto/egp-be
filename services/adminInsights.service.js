const MAX_EXPORT_ROWS = 5000;
const DEFAULT_EXPORT_ROWS = 1000;
const REPORT_TYPES = new Set(["users", "tenders", "orders", "payments", "migrations"]);

const createDateRange = (from, to, defaultDays = 30) => {
  const end = to ? new Date(to) : new Date();
  if (Number.isNaN(end.getTime())) throw new Error("invalid_to_date");
  end.setUTCHours(23, 59, 59, 999);
  const start = from ? new Date(from) : new Date(end.getTime() - defaultDays * 24 * 60 * 60 * 1000);
  if (Number.isNaN(start.getTime())) throw new Error("invalid_from_date");
  start.setUTCHours(0, 0, 0, 0);
  if (start > end) throw new Error("invalid_date_range");
  return { start, end };
};

const percentChange = (current, previous) => {
  if (previous === 0) return current === 0 ? 0 : 100;
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

const getManagementSummary = async ({ from, to } = {}) => {
  const User = require("../models/User");
  const LiveTender = require("../models/LiveTender");
  const JobOrder = require("../models/JobOrder");
  const Payment = require("../models/Payment");
  const CompanyMigration = require("../models/CompanyMigration");

  const { start, end } = createDateRange(from, to);
  const duration = end.getTime() - start.getTime() + 1;
  const previousEnd = new Date(start.getTime() - 1);
  const previousStart = new Date(previousEnd.getTime() - duration + 1);
  const currentFilter = { createdAt: { $gte: start, $lte: end } };
  const previousFilter = { createdAt: { $gte: previousStart, $lte: previousEnd } };

  const [
    users,
    previousUsers,
    tenders,
    previousTenders,
    orders,
    previousOrders,
    paymentRows,
    previousPaymentRows,
    pendingOrders,
    pendingMigrations,
    incompleteProfiles,
  ] = await Promise.all([
    User.countDocuments(currentFilter),
    User.countDocuments(previousFilter),
    LiveTender.countDocuments(currentFilter),
    LiveTender.countDocuments(previousFilter),
    JobOrder.countDocuments(currentFilter),
    JobOrder.countDocuments(previousFilter),
    Payment.aggregate([{ $match: currentFilter }, { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$transactionAmount" } } }]),
    Payment.aggregate([{ $match: previousFilter }, { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$transactionAmount" } } }]),
    JobOrder.countDocuments({ status: { $nin: ["fulfilled", "completed", "cancelled", "canceled"] } }),
    CompanyMigration.countDocuments({ isUpToDate: false }),
    User.countDocuments({ isProfileComplete: false }),
  ]);

  const payments = paymentRows[0] || { count: 0, amount: 0 };
  const previousPayments = previousPaymentRows[0] || { count: 0, amount: 0 };
  return {
    period: { from: start, to: end, previousFrom: previousStart, previousTo: previousEnd },
    registrations: { current: users, previous: previousUsers, changePercent: percentChange(users, previousUsers) },
    liveTendersAdded: { current: tenders, previous: previousTenders, changePercent: percentChange(tenders, previousTenders) },
    ordersCreated: { current: orders, previous: previousOrders, changePercent: percentChange(orders, previousOrders) },
    payments: {
      count: payments.count,
      amount: payments.amount,
      previousCount: previousPayments.count,
      previousAmount: previousPayments.amount,
      amountChangePercent: percentChange(payments.amount, previousPayments.amount),
    },
    currentBacklog: { pendingOrders, pendingMigrations, incompleteProfiles },
  };
};

const getOperationalAlerts = async ({ staleHours = 24, limit = 20 } = {}) => {
  const JobOrder = require("../models/JobOrder");
  const CompanyMigration = require("../models/CompanyMigration");
  const User = require("../models/User");
  const LiveTender = require("../models/LiveTender");
  const safeHours = Math.min(Math.max(Number(staleHours) || 24, 1), 720);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 20);
  const cutoff = new Date(Date.now() - safeHours * 60 * 60 * 1000);

  const pendingStatus = { $nin: ["fulfilled", "completed", "cancelled", "canceled"] };
  const [staleOrderCount, staleOrders, staleMigrationCount, staleMigrations, incompleteProfiles, incompleteTenderCount] =
    await Promise.all([
      JobOrder.countDocuments({ status: pendingStatus, createdAt: { $lt: cutoff } }),
      JobOrder.find({ status: pendingStatus, createdAt: { $lt: cutoff } })
        .select("orderId user status totalPrice createdAt")
        .sort({ createdAt: 1 })
        .limit(safeLimit)
        .lean(),
      CompanyMigration.countDocuments({ isUpToDate: false, createdAt: { $lt: cutoff } }),
      CompanyMigration.find({ isUpToDate: false, createdAt: { $lt: cutoff } })
        .select("companyName user ltmDistrict createdAt")
        .sort({ createdAt: 1 })
        .limit(safeLimit)
        .lean(),
      User.countDocuments({ isProfileComplete: false }),
      LiveTender.countDocuments({
        $or: [
          { tenderId: null },
          { organization: { $in: [null, ""] } },
          { locationDistrict: { $in: [null, ""] } },
          { openingDateTime: { $in: [null, ""] } },
        ],
      }),
    ]);

  const alerts = [];
  if (staleOrderCount) alerts.push({ code: "STALE_ORDERS", severity: "high", count: staleOrderCount, thresholdHours: safeHours, records: staleOrders });
  if (staleMigrationCount) alerts.push({ code: "STALE_MIGRATIONS", severity: "medium", count: staleMigrationCount, thresholdHours: safeHours, records: staleMigrations });
  if (incompleteTenderCount) alerts.push({ code: "INCOMPLETE_TENDERS", severity: "medium", count: incompleteTenderCount });
  if (incompleteProfiles) alerts.push({ code: "INCOMPLETE_PROFILES", severity: "low", count: incompleteProfiles });

  return {
    generatedAt: new Date(),
    thresholdHours: safeHours,
    alertCount: alerts.length,
    severityCounts: alerts.reduce((acc, alert) => ({ ...acc, [alert.severity]: (acc[alert.severity] || 0) + 1 }), {}),
    alerts,
  };
};

const csvEscape = (value) => {
  if (value === null || value === undefined) return "";
  const raw = Array.isArray(value) ? value.join("; ") : value instanceof Date ? value.toISOString() : String(value);
  const normalized = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(normalized) ? `"${normalized.replace(/"/g, '""')}"` : normalized;
};

const toCsv = (columns, rows) => {
  const header = columns.map((column) => csvEscape(column.label)).join(",");
  const body = rows.map((row) => columns.map((column) => csvEscape(row[column.key])).join(",")).join("\r\n");
  return `${header}\r\n${body}${body ? "\r\n" : ""}`;
};

const reportDefinitions = {
  users: {
    model: "User",
    select: "userId name email phone whatsApp role district wallet isProfileComplete createdAt",
    columns: [
      ["userId", "User ID"], ["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["whatsApp", "WhatsApp"],
      ["role", "Role"], ["district", "District"], ["walletBalance", "Wallet Balance"], ["walletCoins", "Wallet Coins"],
      ["isProfileComplete", "Profile Complete"], ["createdAt", "Created At"],
    ],
    map: (row) => ({ ...row, walletBalance: row.wallet?.balance ?? 0, walletCoins: row.wallet?.coins ?? 0 }),
  },
  tenders: {
    model: "LiveTender",
    select: "tenderId BriefDescriptionofWorks organization ProcurementType procurementMethod publicationDateTime openingDateTime locationDistrict createdAt",
    columns: [["tenderId", "Tender ID"], ["BriefDescriptionofWorks", "Description"], ["organization", "Organization"], ["ProcurementType", "Procurement Type"], ["procurementMethod", "Method"], ["locationDistrict", "District"], ["publicationDateTime", "Published"], ["openingDateTime", "Opening"], ["createdAt", "Created At"]],
  },
  orders: {
    model: "JobOrder",
    select: "orderId user status totalPrice remainingBalance jobOrders createdAt",
    columns: [["orderId", "Order ID"], ["user", "User Email"], ["status", "Status"], ["totalPrice", "Total Price"], ["remainingBalance", "Remaining Balance"], ["itemCount", "Item Count"], ["createdAt", "Created At"]],
    map: (row) => ({ ...row, itemCount: row.jobOrders?.length || 0 }),
  },
  payments: {
    model: "Payment",
    select: "transactionId transactionType transactionAmount transactionReference wallet createdAt",
    columns: [["transactionId", "Transaction ID"], ["transactionType", "Type"], ["transactionAmount", "Amount"], ["transactionReference", "Reference"], ["wallet", "Wallet Credit"], ["createdAt", "Created At"]],
  },
  migrations: {
    model: "CompanyMigration",
    select: "companyName egpEmail user isUpToDate ltmDistrict companyAddress proprietorName createdAt",
    columns: [["companyName", "Company"], ["egpEmail", "EGP Email"], ["user", "User Email"], ["isUpToDate", "Completed"], ["ltmDistrict", "LTM District"], ["companyAddress", "Company Address"], ["proprietorName", "Proprietor"], ["createdAt", "Created At"]],
  },
};

const generateAdminReport = async (type, { format = "csv", limit = DEFAULT_EXPORT_ROWS, from, to } = {}) => {
  if (!REPORT_TYPES.has(type)) throw new Error("unsupported_report_type");
  if (!['csv', 'json'].includes(format)) throw new Error("unsupported_report_format");
  const safeLimit = Math.min(Math.max(Number(limit) || DEFAULT_EXPORT_ROWS, 1), MAX_EXPORT_ROWS);
  const definition = reportDefinitions[type];
  const Model = require(`../models/${definition.model}`);
  const filter = {};
  if (from || to) {
    const { start, end } = createDateRange(from, to);
    filter.createdAt = { $gte: start, $lte: end };
  }
  const documents = await Model.find(filter).select(definition.select).sort({ createdAt: -1 }).limit(safeLimit).lean();
  const columns = definition.columns.map(([key, label]) => ({ key, label }));
  const mappedRows = documents.map((document) => (definition.map ? definition.map(document) : document));
  const rows = mappedRows.map((row) =>
    Object.fromEntries(columns.map((column) => [column.key, row[column.key]]))
  );
  return {
    type,
    format,
    rowCount: rows.length,
    cappedAt: safeLimit,
    generatedAt: new Date(),
    filename: `${type}-report-${new Date().toISOString().slice(0, 10)}.${format}`,
    contentType: format === "csv" ? "text/csv; charset=utf-8" : "application/json; charset=utf-8",
    body: format === "csv" ? `\uFEFF${toCsv(columns, rows)}` : JSON.stringify({ type, generatedAt: new Date(), rows }, null, 2),
  };
};

module.exports = {
  getManagementSummary,
  getOperationalAlerts,
  generateAdminReport,
  createDateRange,
  percentChange,
  toCsv,
  REPORT_TYPES,
  MAX_EXPORT_ROWS,
};