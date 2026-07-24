/**
 * Company-migration admin read tool: get_migration_summary.
 */

const {
  Joi,
  stringFilter,
  pagingProperties,
  functionTool,
  pageSchema,
  insensitive,
  pagination,
  formatReport,
} = require("./_shared");

const tools = [
  functionTool(
    "get_migration_summary",
    "Get company-migration totals, pending/completed breakdowns, and an optional bounded list filtered by user email, LTM district, or status.",
    {
      status: { type: "string", enum: ["pending", "completed", "all"], default: "all" },
      userEmail: { type: "string", format: "email" },
      district: stringFilter,
      includeRecords: { type: "boolean", default: false },
      ...pagingProperties,
    }
  ),
];

const schemas = {
  get_migration_summary: Joi.object({
    status: Joi.string().valid("pending", "completed", "all").default("all"),
    userEmail: Joi.string().trim().lowercase().email(),
    district: Joi.string().trim().min(1).max(100),
    includeRecords: Joi.boolean().default(false),
    ...pageSchema,
  }),
};

const execute = async (name, args) => {
  if (name !== "get_migration_summary") return { ok: false, error: "unknown_tool" };
  const CompanyMigration = require("../../../models/CompanyMigration");
  const filter = {};
  if (args.status !== "all") filter.isUpToDate = args.status === "completed";
  if (args.userEmail) filter.user = args.userEmail;
  if (args.district) filter.ltmDistrict = insensitive(args.district);
  const [total, pending, completed] = await Promise.all([
    CompanyMigration.countDocuments(filter),
    CompanyMigration.countDocuments({ ...filter, isUpToDate: false }),
    CompanyMigration.countDocuments({ ...filter, isUpToDate: true }),
  ]);
  let records;
  if (args.includeRecords) {
    const { limit, skip } = pagination(args);
    records = await CompanyMigration.find(filter)
      .select("companyName egpEmail user isUpToDate ltmDistrict companyAddress proprietorName createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  }
  return { ok: true, data: { total, pending, completed, page: args.page, limit: args.limit, records } };
};

const format = (name, result, language) => formatReport(name, result, language);

module.exports = { tools, schemas, execute, format };
