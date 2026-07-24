/**
 * Insights admin read tools.
 *
 * Granular: get_management_summary, get_operational_alerts (delegate to
 *           services/adminInsights.service.js).
 * Composite: get_platform_overview — executive snapshot in ONE call so the
 *            model answers "how is the platform doing" without chaining several
 *            statistics tools.
 */

const {
  Joi,
  MAX_RESULTS,
  functionTool,
  baseSchema,
  formatReport,
} = require("./_shared");

const tools = [
  functionTool(
    "get_management_summary",
    "Get an executive management summary for a date range with user registration, tender, order, payment, and current backlog comparisons.",
    {
      from: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      to: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
    }
  ),
  functionTool(
    "get_operational_alerts",
    "Detect current operational risks such as stale orders, stale migrations, incomplete tenders, and incomplete user profiles.",
    {
      staleHours: { type: "integer", minimum: 1, maximum: 720, default: 24 },
      limit: { type: "integer", minimum: 1, maximum: MAX_RESULTS, default: MAX_RESULTS },
    }
  ),
  functionTool(
    "get_platform_overview",
    "Executive platform snapshot in ONE call: current totals for users, live tenders, orders and payments, pending migrations, orders-by-status and payments-by-type breakdowns, current backlog (pending orders/migrations, incomplete profiles), and an active/inactive user headline (active = tracked activity within activeWithinDays). Prefer this over calling several statistics tools when the admin wants an overall picture of the platform.",
    {
      activeWithinDays: { type: "integer", minimum: 1, maximum: 365, default: 30 },
    }
  ),
];

const schemas = {
  get_management_summary: Joi.object({ ...baseSchema }),
  get_operational_alerts: Joi.object({
    staleHours: Joi.number().integer().min(1).max(720).default(24),
    limit: Joi.number().integer().min(1).max(MAX_RESULTS).default(MAX_RESULTS),
  }),
  get_platform_overview: Joi.object({
    activeWithinDays: Joi.number().integer().min(1).max(365).default(30),
  }),
};

const executeOverview = async (args) => {
  const User = require("../../../models/User");
  const LiveTender = require("../../../models/LiveTender");
  const JobOrder = require("../../../models/JobOrder");
  const Payment = require("../../../models/Payment");
  const CompanyMigration = require("../../../models/CompanyMigration");
  const UserActivity = require("../../../models/UserActivity");

  const cutoff = new Date(Date.now() - args.activeWithinDays * 24 * 60 * 60 * 1000);

  const [
    users,
    liveTenders,
    orders,
    pendingMigrations,
    ordersByStatus,
    paymentsAgg,
    paymentsByType,
    activityAgg,
    incompleteProfiles,
    pendingOrders,
  ] = await Promise.all([
    User.countDocuments(),
    LiveTender.countDocuments(),
    JobOrder.countDocuments(),
    CompanyMigration.countDocuments({ isUpToDate: false }),
    JobOrder.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }]),
    Payment.aggregate([{ $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$transactionAmount" } } }]),
    Payment.aggregate([
      { $group: { _id: "$transactionType", count: { $sum: 1 }, amount: { $sum: "$transactionAmount" } } },
      { $sort: { amount: -1, _id: 1 } },
    ]),
    User.aggregate([
      {
        $lookup: {
          from: UserActivity.collection.name,
          let: { u: "$userId" },
          pipeline: [
            { $match: { $expr: { $eq: ["$userId", "$$u"] } } },
            { $group: { _id: null, last: { $max: "$createdAt" } } },
          ],
          as: "a",
        },
      },
      { $set: { last: { $ifNull: [{ $arrayElemAt: ["$a.last", 0] }, null] } } },
      { $group: { _id: null, total: { $sum: 1 }, active: { $sum: { $cond: [{ $gte: ["$last", cutoff] }, 1, 0] } } } },
    ]),
    User.countDocuments({ isProfileComplete: false }),
    JobOrder.countDocuments({ status: { $in: ["processing", "waiting", "working"] } }),
  ]);

  const activity = activityAgg[0] || { total: 0, active: 0 };
  const payments = paymentsAgg[0] || { count: 0, amount: 0 };

  return {
    ok: true,
    data: {
      users,
      liveTenders,
      orders,
      pendingMigrations,
      payments: { count: payments.count || 0, amount: payments.amount || 0 },
      ordersByStatus: ordersByStatus.map((r) => ({ key: r._id ?? "unknown", count: r.count })),
      paymentsByType: paymentsByType.map((r) => ({ key: r._id ?? "unknown", count: r.count, amount: r.amount })),
      backlog: { pendingOrders, pendingMigrations, incompleteProfiles },
      activity: {
        activeWithinDays: args.activeWithinDays,
        total: activity.total || 0,
        active: activity.active || 0,
        inactive: (activity.total || 0) - (activity.active || 0),
      },
    },
  };
};

const execute = async (name, args) => {
  if (name === "get_management_summary" || name === "get_operational_alerts") {
    const { getManagementSummary, getOperationalAlerts } = require("../../adminInsights.service");
    const data = name === "get_management_summary" ? await getManagementSummary(args) : await getOperationalAlerts(args);
    return { ok: true, data };
  }
  if (name === "get_platform_overview") return executeOverview(args);
  return { ok: false, error: "unknown_tool" };
};

const formatOverview = (data, language = "bn") => {
  const bn = language === "bn";
  const lines = [
    bn ? "## প্ল্যাটফর্ম ওভারভিউ" : "## Platform overview",
    `${bn ? "মোট ব্যবহারকারী" : "Total users"}: ${data.users} | ${bn ? "লাইভ টেন্ডার" : "Live tenders"}: ${data.liveTenders} | ${bn ? "অর্ডার" : "Orders"}: ${data.orders}`,
    `${bn ? "পেমেন্ট" : "Payments"}: ${data.payments?.count || 0} (${bn ? "পরিমাণ" : "amount"}: ${data.payments?.amount || 0}) | ${bn ? "পেন্ডিং মাইগ্রেশন" : "Pending migrations"}: ${data.pendingMigrations}`,
    `${bn ? "সক্রিয় ব্যবহারকারী" : "Active users"}: ${data.activity?.active || 0}/${data.activity?.total || 0} ${bn ? `(গত ${data.activity?.activeWithinDays} দিনে)` : `(last ${data.activity?.activeWithinDays} days)`}`,
    "",
    bn ? "### বর্তমান ব্যাকলগ" : "### Current backlog",
    `- ${bn ? "পেন্ডিং অর্ডার" : "Pending orders"}: ${data.backlog?.pendingOrders || 0}`,
    `- ${bn ? "পেন্ডিং মাইগ্রেশন" : "Pending migrations"}: ${data.backlog?.pendingMigrations || 0}`,
    `- ${bn ? "অসম্পূর্ণ প্রোফাইল" : "Incomplete profiles"}: ${data.backlog?.incompleteProfiles || 0}`,
  ];
  if (data.ordersByStatus?.length) {
    lines.push("", bn ? "### অর্ডার স্ট্যাটাস অনুযায়ী" : "### Orders by status");
    for (const row of data.ordersByStatus) lines.push(`- ${row.key}: ${row.count}`);
  }
  if (data.paymentsByType?.length) {
    lines.push("", bn ? "### পেমেন্ট টাইপ অনুযায়ী" : "### Payments by type");
    for (const row of data.paymentsByType) lines.push(`- ${row.key}: ${row.count} (${row.amount})`);
  }
  return lines.join("\n");
};

const format = (name, result, language = "bn") => {
  if (name === "get_platform_overview") {
    if (!result?.ok) {
      const bn = language === "bn";
      const detail = result?.details?.join("; ") || result?.error || "unknown_error";
      return bn ? `ওভারভিউ তৈরি করা যায়নি: ${detail}` : `Could not build the overview: ${detail}`;
    }
    return formatOverview(result.data, language);
  }
  return formatReport(name, result, language);
};

module.exports = { tools, schemas, execute, format };
