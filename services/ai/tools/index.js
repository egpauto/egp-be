/**
 * Admin read-tool registry.
 *
 * Imports every domain tool module, concatenates their OpenAI function schemas
 * into ADMIN_READ_TOOLS, and dispatches execute/format/validate to the owning
 * domain by tool name. Re-exports the public surface consumed by the
 * orchestrator and by the services/aiAdminTools.service.js compat facade:
 *   ADMIN_READ_TOOLS, ADMIN_READ_TOOL_NAMES, executeAdminReadTool,
 *   validateArguments, formatAdminToolResult, MAX_RESULTS
 */

const { validateAgainstSchema, MAX_RESULTS } = require("./_shared");
const usersTools = require("./users.read.tool");
const tendersTools = require("./tenders.read.tool");
const ordersTools = require("./orders.read.tool");
const paymentsTools = require("./payments.read.tool");
const migrationsTools = require("./migrations.read.tool");
const insightsTools = require("./insights.read.tool");

const DOMAINS = [usersTools, tendersTools, ordersTools, paymentsTools, migrationsTools, insightsTools];

const ADMIN_READ_TOOLS = DOMAINS.flatMap((domain) => domain.tools);
const ADMIN_READ_TOOL_NAMES = new Set(ADMIN_READ_TOOLS.map((tool) => tool.function.name));

// name → owning domain module, for dispatch.
const domainByToolName = new Map();
for (const domain of DOMAINS) {
  for (const tool of domain.tools) domainByToolName.set(tool.function.name, domain);
}

const validateArguments = (name, rawArguments) => {
  const domain = domainByToolName.get(name);
  if (!domain) return { ok: false, error: "unknown_tool" };
  return validateAgainstSchema(domain.schemas[name], rawArguments);
};

const executeAdminReadTool = async (name, rawArguments, options = {}) => {
  // Defense-in-depth: re-check role before any model is loaded or queried.
  if (options.role !== "admin") return { ok: false, error: "forbidden" };
  const domain = domainByToolName.get(name);
  if (!domain) return { ok: false, error: "unknown_tool" };
  const validated = validateAgainstSchema(domain.schemas[name], rawArguments);
  if (!validated.ok) return validated;
  try {
    return await domain.execute(name, validated.value, options);
  } catch (error) {
    console.error(`[admin-read-tool:${name}] execution failed:`, error.message);
    return { ok: false, error: "query_failed" };
  }
};

const formatAdminToolResult = (name, result, language = "bn") => {
  const domain = domainByToolName.get(name);
  if (!domain) {
    const bn = language === "bn";
    return bn ? "অনুমোদিত tool নির্বাচন করা হয়নি।" : "No approved tool was selected.";
  }
  return domain.format(name, result, language);
};

module.exports = {
  ADMIN_READ_TOOLS,
  ADMIN_READ_TOOL_NAMES,
  executeAdminReadTool,
  validateArguments,
  formatAdminToolResult,
  MAX_RESULTS,
};
