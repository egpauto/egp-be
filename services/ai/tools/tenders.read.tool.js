/**
 * Live-tender admin read tools: get_tender_statistics, search_tenders.
 */

const {
  Joi,
  stringFilter,
  pagingProperties,
  functionTool,
  baseSchema,
  pageSchema,
  insensitive,
  pagination,
  formatReport,
} = require("./_shared");

const tools = [
  functionTool(
    "get_tender_statistics",
    "Get exact live tender counts and breakdowns, optionally filtered by district, procurement method, type, organization, or publication date.",
    {
      district: stringFilter,
      method: stringFilter,
      procurementType: stringFilter,
      organization: stringFilter,
      from: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      to: { type: "string", description: "ISO-8601 date, e.g. 2026-07-01" },
      groupBy: { type: "string", enum: ["district", "method", "procurementType", "organization", "none"], default: "none" },
    }
  ),
  functionTool(
    "search_tenders",
    "Search live tenders by tender ID, text, district, method, type, or organization. Results are paginated and capped at 20.",
    {
      tenderId: { type: "integer" },
      query: { type: "string", minLength: 1, maxLength: 150, description: "Work description or organization text" },
      district: stringFilter,
      method: stringFilter,
      procurementType: stringFilter,
      organization: stringFilter,
      ...pagingProperties,
    }
  ),
];

const schemas = {
  get_tender_statistics: Joi.object({
    district: Joi.string().trim().min(1).max(100),
    method: Joi.string().trim().min(1).max(100),
    procurementType: Joi.string().trim().min(1).max(100),
    organization: Joi.string().trim().min(1).max(100),
    ...baseSchema,
    groupBy: Joi.string().valid("district", "method", "procurementType", "organization", "none").default("none"),
  }),
  search_tenders: Joi.object({
    tenderId: Joi.number().integer().positive(),
    query: Joi.string().trim().min(1).max(150),
    district: Joi.string().trim().min(1).max(100),
    method: Joi.string().trim().min(1).max(100),
    procurementType: Joi.string().trim().min(1).max(100),
    organization: Joi.string().trim().min(1).max(100),
    ...pageSchema,
  }),
};

const execute = async (name, args) => {
  if (name !== "get_tender_statistics" && name !== "search_tenders") {
    return { ok: false, error: "unknown_tool" };
  }
  const LiveTender = require("../../../models/LiveTender");
  const filter = {};
  if (args.tenderId) filter.tenderId = args.tenderId;
  if (args.district) filter.locationDistrict = insensitive(args.district);
  if (args.method) filter.procurementMethod = insensitive(args.method);
  if (args.procurementType) filter.ProcurementType = insensitive(args.procurementType);
  if (args.organization) filter.organization = insensitive(args.organization);
  if (args.query) filter.$or = [{ BriefDescriptionofWorks: insensitive(args.query) }, { organization: insensitive(args.query) }];
  if (args.from || args.to) {
    const publicationRange = {};
    if (args.from) publicationRange.$gte = args.from;
    if (args.to) publicationRange.$lte = args.to;
    filter.publicationDateTime = publicationRange;
  }

  if (name === "get_tender_statistics") {
    const total = await LiveTender.countDocuments(filter);
    if (args.groupBy === "none") return { ok: true, data: { total, filters: args } };
    const fieldMap = { district: "$locationDistrict", method: "$procurementMethod", procurementType: "$ProcurementType", organization: "$organization" };
    const rows = await LiveTender.aggregate([
      { $match: filter },
      { $group: { _id: { $ifNull: [fieldMap[args.groupBy], "Unassigned"] }, count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 100 },
    ]);
    return { ok: true, data: { total, groupBy: args.groupBy, breakdown: rows.map((row) => ({ key: row._id ?? "Unassigned", count: row.count })), filters: args } };
  }

  const { page, limit, skip } = pagination(args);
  const [total, records] = await Promise.all([
    LiveTender.countDocuments(filter),
    LiveTender.find(filter)
      .select("tenderId BriefDescriptionofWorks organization ProcurementType procurementMethod publicationDateTime openingDateTime locationDistrict")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
  ]);
  return { ok: true, data: { total, page, limit, hasMore: skip + records.length < total, records } };
};

const format = (name, result, language) => formatReport(name, result, language);

module.exports = { tools, schemas, execute, format };
