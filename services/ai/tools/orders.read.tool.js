/**
 * Job-order admin read tools: get_order_statistics, search_orders.
 */

const {
  Joi,
  stringFilter,
  pagingProperties,
  functionTool,
  baseSchema,
  pageSchema,
  insensitive,
  dateRange,
  pagination,
  groupExpression,
  cleanGroupRows,
  formatReport,
} = require("./_shared");

const tools = [
  functionTool(
    "get_order_statistics",
    "Get exact job-order counts and total recorded prices, optionally filtered by status, user email, or creation date.",
    {
      status: stringFilter,
      userEmail: { type: "string", format: "email" },
      from: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      to: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      groupBy: { type: "string", enum: ["status", "day", "month", "none"], default: "none" },
    }
  ),
  functionTool(
    "search_orders",
    "Search job orders by order ID, user email, or status. Results are paginated and capped at 20.",
    {
      orderId: { type: "integer" },
      userEmail: { type: "string", format: "email" },
      status: stringFilter,
      ...pagingProperties,
    }
  ),
];

const schemas = {
  get_order_statistics: Joi.object({
    status: Joi.string().trim().min(1).max(100),
    userEmail: Joi.string().trim().lowercase().email(),
    ...baseSchema,
    groupBy: Joi.string().valid("status", "day", "month", "none").default("none"),
  }),
  search_orders: Joi.object({
    orderId: Joi.number().integer().positive(),
    userEmail: Joi.string().trim().lowercase().email(),
    status: Joi.string().trim().min(1).max(100),
    ...pageSchema,
  }),
};

const execute = async (name, args) => {
  if (name !== "get_order_statistics" && name !== "search_orders") {
    return { ok: false, error: "unknown_tool" };
  }
  const JobOrder = require("../../../models/JobOrder");
  const filter = {};
  if (args.orderId) filter.orderId = args.orderId;
  if (args.userEmail) filter.user = args.userEmail;
  if (args.status) filter.status = insensitive(args.status);
  const createdAt = dateRange(args.from, args.to);
  if (createdAt) filter.createdAt = createdAt;

  if (name === "get_order_statistics") {
    const total = await JobOrder.countDocuments(filter);
    const amountRows = await JobOrder.aggregate([
      { $match: filter },
      { $group: { _id: null, totalPrice: { $sum: { $convert: { input: "$totalPrice", to: "double", onError: 0, onNull: 0 } } } } },
    ]);
    if (args.groupBy === "none") return { ok: true, data: { total, totalPrice: amountRows[0]?.totalPrice || 0, filters: args } };
    const rows = await JobOrder.aggregate([
      { $match: filter },
      { $group: { _id: groupExpression(args.groupBy, { status: "$status" }), count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]);
    return { ok: true, data: { total, totalPrice: amountRows[0]?.totalPrice || 0, groupBy: args.groupBy, breakdown: cleanGroupRows(rows), filters: args } };
  }

  const { page, limit, skip } = pagination(args);
  const [total, records] = await Promise.all([
    JobOrder.countDocuments(filter),
    JobOrder.find(filter).select("orderId user status totalPrice remainingBalance jobOrders createdAt").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
  ]);
  const safeRecords = records.map((record) => ({ ...record, itemCount: record.jobOrders?.length || 0, jobOrders: undefined }));
  return { ok: true, data: { total, page, limit, hasMore: skip + records.length < total, records: safeRecords } };
};

const format = (name, result, language) => formatReport(name, result, language);

module.exports = { tools, schemas, execute, format };
