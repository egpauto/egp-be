/**
 * Shared primitives for the admin read-tool registry.
 *
 * Each domain tool module (users.read.tool.js, tenders.read.tool.js, …) exports
 * { tools, schemas, execute, format }. This file holds the cross-domain helpers
 * they all build on: the OpenAI function-schema builder, Joi schema fragments,
 * Mongo query helpers, argument validation, and the generic result formatter.
 *
 * Path note: tool modules live in services/ai/tools/, so models resolve via
 * "../../../models/<Name>".
 */

const Joi = require("joi");

const MAX_RESULTS = 20;
const DEFAULT_RESULTS = 10;
const USER_ROLES = ["moderator", "admin", "user", "guest", "user_agent", "tti_agent"];

// ── OpenAI function-schema fragments ─────────────────────────────────────────
const stringFilter = { type: "string", minLength: 1, maxLength: 100 };
const dateFilter = { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" };
const pagingProperties = {
  page: { type: "integer", minimum: 1, maximum: 1000, default: 1 },
  limit: { type: "integer", minimum: 1, maximum: MAX_RESULTS, default: DEFAULT_RESULTS },
};

const functionTool = (name, description, properties, required = []) => ({
  type: "function",
  function: {
    name,
    description,
    parameters: {
      type: "object",
      properties,
      required,
      additionalProperties: false,
    },
  },
});

// ── Joi schema fragments ─────────────────────────────────────────────────────
const baseSchema = {
  from: Joi.date().iso(),
  to: Joi.date().iso().min(Joi.ref("from")),
};
const pageSchema = {
  page: Joi.number().integer().min(1).max(1000).default(1),
  limit: Joi.number().integer().min(1).max(MAX_RESULTS).default(DEFAULT_RESULTS),
};

// ── Mongo query helpers ──────────────────────────────────────────────────────
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const insensitive = (value) => new RegExp(escapeRegex(value), "i");
const dateRange = (from, to) => {
  if (!from && !to) return undefined;
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return range;
};
const pagination = ({ page, limit }) => ({ page, limit, skip: (page - 1) * limit });
const groupExpression = (groupBy, mappings) => {
  if (groupBy === "day") return { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
  if (groupBy === "month") return { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
  return mappings[groupBy];
};
const cleanGroupRows = (rows) => rows.map((row) => ({ key: row._id ?? "Unassigned", count: row.count }));

// ── Argument validation ──────────────────────────────────────────────────────
// Shared by every tool: parse JSON, run Joi with allowUnknown:false so injected
// operators like {$where: ...} or arbitrary Mongo filters are rejected.
const validateAgainstSchema = (schema, rawArguments) => {
  if (!schema) return { ok: false, error: "unknown_tool" };
  let parsed;
  try {
    parsed = typeof rawArguments === "string" ? JSON.parse(rawArguments || "{}") : rawArguments || {};
  } catch {
    return { ok: false, error: "invalid_json" };
  }
  const { value, error } = schema.validate(parsed, { abortEarly: false, allowUnknown: false, stripUnknown: false });
  if (error) return { ok: false, error: "invalid_arguments", details: error.details.map((item) => item.message) };
  return { ok: true, value };
};

// ── Generic result formatter ─────────────────────────────────────────────────
// Renders the labelled bn/en summary used by the granular report/search tools.
// Composite tools (get_user_overview, get_platform_overview) use their own
// formatters; management_summary / operational_alerts / activity_status have
// special-case headers below before falling through to the generic body.
const REPORT_TITLES = {
  get_user_activity_status: { bn: "ব্যবহারকারী সক্রিয়তা", en: "User activity status" },
  get_user_statistics: { bn: "ব্যবহারকারী পরিসংখ্যান", en: "User statistics" },
  search_users: { bn: "ব্যবহারকারী অনুসন্ধান", en: "User search" },
  get_tender_statistics: { bn: "লাইভ টেন্ডার পরিসংখ্যান", en: "Live tender statistics" },
  search_tenders: { bn: "টেন্ডার অনুসন্ধান", en: "Tender search" },
  get_order_statistics: { bn: "জব অর্ডার পরিসংখ্যান", en: "Job-order statistics" },
  search_orders: { bn: "অর্ডার অনুসন্ধান", en: "Order search" },
  get_payment_summary: { bn: "পেমেন্ট সারাংশ", en: "Payment summary" },
  get_migration_summary: { bn: "কোম্পানি মাইগ্রেশন সারাংশ", en: "Company migration summary" },
};

const formatReport = (name, result, language = "bn") => {
  const bn = language === "bn";
  if (!result?.ok) {
    const detail = result?.details?.join("; ") || result?.error || "unknown_error";
    return bn ? `অনুরোধটি সম্পন্ন করা যায়: ${detail}` : `The request could not be completed: ${detail}`;
  }
  const data = result.data || result;

  if (name === "get_management_summary") {
    const backlog = data.currentBacklog || {};
    return [
      bn ? "## ব্যবস্থাপনা সারাংশ" : "## Management summary",
      `${bn ? "নতুন ব্যবহারকারী" : "New users"}: ${data.registrations.current} (${data.registrations.changePercent}%)`,
      `${bn ? "নতুন লাইভ টেন্ডার" : "Live tenders added"}: ${data.liveTendersAdded.current} (${data.liveTendersAdded.changePercent}%)`,
      `${bn ? "নতুন অর্ডার" : "Orders created"}: ${data.ordersCreated.current} (${data.ordersCreated.changePercent}%)`,
      `${bn ? "পেমেন্ট" : "Payments"}: ${data.payments.count} | ${bn ? "পরিমাণ" : "Amount"}: ${data.payments.amount} (${data.payments.amountChangePercent}%)`,
      "",
      bn ? "### বর্তমান ব্যাকলগ" : "### Current backlog",
      `- ${bn ? "পেন্ডিং অর্ডার" : "Pending orders"}: ${backlog.pendingOrders || 0}`,
      `- ${bn ? "পেন্ডিং মাইগ্রেশন" : "Pending migrations"}: ${backlog.pendingMigrations || 0}`,
      `- ${bn ? "অসম্পূর্ণ প্রোফাইল" : "Incomplete profiles"}: ${backlog.incompleteProfiles || 0}`,
    ].join("\n");
  }

  if (name === "get_operational_alerts") {
    const lines = [
      bn ? "## অপারেশনাল সতর্কতা" : "## Operational alerts",
      `${bn ? "মোট alert category" : "Alert categories"}: ${data.alertCount}`,
    ];
    for (const alert of data.alerts || []) {
      lines.push(`- [${alert.severity.toUpperCase()}] ${alert.code}: ${alert.count}`);
      for (const record of alert.records || []) {
        const identity = record.orderId || record.companyName || record.user || "record";
        lines.push(`  - ${identity} | ${record.status || record.user || ""} | ${record.createdAt || ""}`);
      }
    }
    if (!data.alertCount) lines.push(bn ? "বর্তমানে কোনো operational alert নেই।" : "There are no operational alerts right now.");
    return lines.join("\n");
  }

  const titleEntry = REPORT_TITLES[name];
  const title = titleEntry ? (bn ? titleEntry.bn : titleEntry.en) : (bn ? "অ্যাডমিন রিপোর্ট" : "Admin report");

  const lines = [`## ${title}`];
  if (name === "get_user_activity_status") {
    lines.push(
      `${bn ? "সক্রিয়তার সংজ্ঞা" : "Activity definition"}: ${bn ? `গত ${data.activeWithinDays} দিনে tracked activity আছে` : `tracked activity within the last ${data.activeWithinDays} days`}`,
      `${bn ? "মোট ব্যবহারকারী" : "Total users"}: ${data.total || 0}`,
      `${bn ? "সক্রিয়" : "Active"}: ${data.active || 0}`,
      `${bn ? "নিষ্ক্রিয়" : "Inactive"}: ${data.inactive || 0}`,
      `${bn ? "কখনও activity নেই" : "Never active"}: ${data.neverActive || 0}`
    );
  }
  if (name !== "get_user_activity_status" && data.total !== undefined) lines.push(`${bn ? "মোট" : "Total"}: ${data.total}`);
  if (data.totalPrice !== undefined) lines.push(`${bn ? "মোট মূল্য" : "Total price"}: ${data.totalPrice}`);
  if (data.pending !== undefined) lines.push(`${bn ? "পেন্ডিং" : "Pending"}: ${data.pending}`);
  if (data.completed !== undefined) lines.push(`${bn ? "সম্পন্ন" : "Completed"}: ${data.completed}`);
  if (data.totals) {
    lines.push(`${bn ? "লেনদেন" : "Transactions"}: ${data.totals.count || 0}`);
    lines.push(`${bn ? "মোট পরিমাণ" : "Total amount"}: ${data.totals.amount || 0}`);
    lines.push(`${bn ? "ওয়ালেট ক্রেডিট" : "Wallet credit"}: ${data.totals.walletCredit || 0}`);
  }
  if (data.filters) {
    const appliedFilters = Object.entries(data.filters)
      .filter(([key, value]) => value !== undefined && value !== null && value !== "" && !(key === "groupBy" && value === "none"))
      .map(([key, value]) => `${key}=${value}`);
    if (appliedFilters.length) {
      lines.push(`${bn ? "প্রযোজ্য ফিল্টার" : "Applied filters"}: ${appliedFilters.join(", ")}`);
    }
  }
  if (data.breakdown?.length) {
    lines.push("", bn ? "### বিভাজন" : "### Breakdown");
    for (const row of data.breakdown) {
      lines.push(`- ${row.key}: ${row.count}${row.amount !== undefined ? ` | ${row.amount}` : ""}`);
    }
  }
  const records = data.records || data.recent || [];
  if (records.length) {
    lines.push("", bn ? "### ফলাফল" : "### Results");
    records.forEach((record, index) => {
      const safePairs = Object.entries(record)
        .filter(([key, value]) => !["_id", "__v"].includes(key) && value !== undefined && typeof value !== "object")
        .map(([key, value]) => `${key}: ${value}`);
      if (record.district?.length) safePairs.push(`district: ${record.district.join(", ")}`);
      if (record.wallet) safePairs.push(`walletBalance: ${record.wallet.balance ?? 0} | walletCoins: ${record.wallet.coins ?? 0}`);
      lines.push(`${index + 1}. ${safePairs.join(" | ")}`);
    });
  } else if (name.startsWith("search_")) {
    lines.push("", bn ? "কোনো ফলাফল পাওয়া যায়নি।" : "No results found.");
  }
  if (data.page) {
    lines.push("", `${bn ? "পৃষ্ঠা" : "Page"}: ${data.page} | ${bn ? "সীমা" : "Limit"}: ${data.limit}`);
    if (data.hasMore) lines.push(bn ? "আরও ফলাফল আছে।" : "More results are available.");
  }
  return lines.join("\n");
};

module.exports = {
  Joi,
  MAX_RESULTS,
  DEFAULT_RESULTS,
  USER_ROLES,
  stringFilter,
  dateFilter,
  pagingProperties,
  functionTool,
  baseSchema,
  pageSchema,
  escapeRegex,
  insensitive,
  dateRange,
  pagination,
  groupExpression,
  cleanGroupRows,
  validateAgainstSchema,
  formatReport,
};
