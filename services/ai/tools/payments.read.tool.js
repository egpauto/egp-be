/**
 * Payment admin read tool: get_payment_summary.
 */

const {
  Joi,
  stringFilter,
  MAX_RESULTS,
  functionTool,
  baseSchema,
  insensitive,
  dateRange,
  groupExpression,
  formatReport,
} = require("./_shared");

const tools = [
  functionTool(
    "get_payment_summary",
    "Get payment counts and amounts, optionally filtered by transaction type or creation date. Can return a bounded list of recent payments.",
    {
      transactionType: stringFilter,
      from: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      to: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      groupBy: { type: "string", enum: ["transactionType", "day", "month", "none"], default: "none" },
      includeRecent: { type: "boolean", default: false },
      limit: { type: "integer", minimum: 1, maximum: MAX_RESULTS, default: 10 },
    }
  ),
];

const schemas = {
  get_payment_summary: Joi.object({
    transactionType: Joi.string().trim().min(1).max(100),
    ...baseSchema,
    groupBy: Joi.string().valid("transactionType", "day", "month", "none").default("none"),
    includeRecent: Joi.boolean().default(false),
    limit: Joi.number().integer().min(1).max(MAX_RESULTS).default(10),
  }),
};

const execute = async (name, args) => {
  if (name !== "get_payment_summary") return { ok: false, error: "unknown_tool" };
  const Payment = require("../../../models/Payment");
  const filter = {};
  if (args.transactionType) filter.transactionType = insensitive(args.transactionType);
  const createdAt = dateRange(args.from, args.to);
  if (createdAt) filter.createdAt = createdAt;
  const totals = await Payment.aggregate([
    { $match: filter },
    { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$transactionAmount" }, walletCredit: { $sum: "$wallet" } } },
  ]);
  let breakdown = [];
  if (args.groupBy !== "none") {
    const rows = await Payment.aggregate([
      { $match: filter },
      { $group: { _id: groupExpression(args.groupBy, { transactionType: "$transactionType" }), count: { $sum: 1 }, amount: { $sum: "$transactionAmount" } } },
      { $sort: { amount: -1, _id: 1 } },
    ]);
    breakdown = rows.map((row) => ({ key: row._id ?? "Unassigned", count: row.count, amount: row.amount }));
  }
  const recent = args.includeRecent
    ? await Payment.find(filter).select("transactionId transactionType transactionAmount transactionReference wallet createdAt").sort({ createdAt: -1 }).limit(args.limit).lean()
    : undefined;
  return { ok: true, data: { totals: totals[0] || { count: 0, amount: 0, walletCredit: 0 }, groupBy: args.groupBy, breakdown, recent } };
};

const format = (name, result, language) => formatReport(name, result, language);

module.exports = { tools, schemas, execute, format };
