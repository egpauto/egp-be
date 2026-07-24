/**
 * Admin action-proposal pipeline (moved verbatim from services/aiAdminActions.service.js).
 *
 * Six propose_* tools + the propose → confirm → audit pipeline. The AI never
 * writes the DB: it proposes; the admin confirms with a server-HMAC'd single-use
 * code; execution runs inside a mongoose transaction with optimistic-concurrency
 * guards; the result is written to an append-only audit collection.
 *
 * Only the model require paths changed (../models → ../../models) because this
 * file now lives one directory deeper.
 */

const crypto = require("crypto");
const mongoose = require("mongoose");
const Joi = require("joi");
const PendingAdminAction = require("../../models/PendingAdminAction");
const AdminActionAudit = require("../../models/AdminActionAudit");

const ACTION_TTL_MS = 10 * 60 * 1000;
const USER_ROLES = ["moderator", "admin", "user", "guest", "user_agent", "tti_agent"];
const ORDER_STATUSES = ["processing", "waiting", "working", "fulfilled", "cancelled", "canceled"];
const TENDER_FIELDS = ["estimatedCost", "documentPrice", "locationDistrict", "organization", "similarNatureWork", "qualityCriteria", "tenderStatus", "descriptionOfWorks", "budgetType"];

const proposalTool = (name, description, properties, required) => ({
  type: "function",
  function: {
    name,
    description: `${description} This only creates a preview; it never executes the change.`,
    parameters: { type: "object", properties, required, additionalProperties: false },
  },
});

const reasonProperty = { type: "string", minLength: 3, maxLength: 300 };
const ADMIN_ACTION_PROPOSAL_TOOLS = [
  proposalTool("propose_wallet_adjustment", "Propose an admin wallet balance/coin adjustment for a user.", {
    userEmail: { type: "string", format: "email" },
    balanceDelta: { type: "number", minimum: -1000000, maximum: 1000000 },
    coinsDelta: { type: "number", minimum: -1000000, maximum: 1000000 },
    reason: reasonProperty,
  }, ["userEmail", "reason"]),
  proposalTool("propose_user_role_change", "Propose changing a user's role.", {
    userEmail: { type: "string", format: "email" }, newRole: { type: "string", enum: USER_ROLES }, reason: reasonProperty,
  }, ["userEmail", "newRole", "reason"]),
  proposalTool("propose_order_status_change", "Propose changing a job order's top-level status.", {
    orderId: { type: "integer" }, newStatus: { type: "string", enum: ORDER_STATUSES }, reason: reasonProperty,
  }, ["orderId", "newStatus", "reason"]),
  proposalTool("propose_tender_field_update", "Propose updating one allowlisted tender field.", {
    tenderId: { type: "integer" }, field: { type: "string", enum: TENDER_FIELDS }, value: { type: ["string", "number"] }, reason: reasonProperty,
  }, ["tenderId", "field", "value", "reason"]),
  proposalTool("propose_migration_status_change", "Propose marking a company migration completed or pending.", {
    egpEmail: { type: "string", format: "email" }, completed: { type: "boolean" }, reason: reasonProperty,
  }, ["egpEmail", "completed", "reason"]),
  proposalTool("propose_promo_status_change", "Propose activating or deactivating a promo code.", {
    code: { type: "string", minLength: 1, maxLength: 100 }, active: { type: "boolean" }, reason: reasonProperty,
  }, ["code", "active", "reason"]),
];

const schemas = {
  propose_wallet_adjustment: Joi.object({
    userEmail: Joi.string().trim().lowercase().email().required(),
    balanceDelta: Joi.number().min(-1000000).max(1000000).default(0),
    coinsDelta: Joi.number().min(-1000000).max(1000000).default(0),
    reason: Joi.string().trim().min(3).max(300).required(),
  }).custom((value, helpers) => value.balanceDelta === 0 && value.coinsDelta === 0 ? helpers.error("any.invalid") : value),
  propose_user_role_change: Joi.object({ userEmail: Joi.string().trim().lowercase().email().required(), newRole: Joi.string().valid(...USER_ROLES).required(), reason: Joi.string().trim().min(3).max(300).required() }),
  propose_order_status_change: Joi.object({ orderId: Joi.number().integer().positive().required(), newStatus: Joi.string().valid(...ORDER_STATUSES).required(), reason: Joi.string().trim().min(3).max(300).required() }),
  propose_tender_field_update: Joi.object({ tenderId: Joi.number().integer().positive().required(), field: Joi.string().valid(...TENDER_FIELDS).required(), value: Joi.alternatives().try(Joi.string().max(1000), Joi.number()).required(), reason: Joi.string().trim().min(3).max(300).required() }),
  propose_migration_status_change: Joi.object({ egpEmail: Joi.string().trim().lowercase().email().required(), completed: Joi.boolean().required(), reason: Joi.string().trim().min(3).max(300).required() }),
  propose_promo_status_change: Joi.object({ code: Joi.string().trim().min(1).max(100).required(), active: Joi.boolean().required(), reason: Joi.string().trim().min(3).max(300).required() }),
};

const toolToAction = {
  propose_wallet_adjustment: "adjust_user_wallet",
  propose_user_role_change: "change_user_role",
  propose_order_status_change: "change_order_status",
  propose_tender_field_update: "update_tender_field",
  propose_migration_status_change: "set_migration_status",
  propose_promo_status_change: "set_promo_status",
};

const hashConfirmation = (actionId, code) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is required for admin action confirmation");
  return crypto.createHmac("sha256", secret).update(`${actionId}:${code}`).digest("hex");
};
const safeEqual = (left, right) => {
  const a = Buffer.from(left || "", "hex");
  const b = Buffer.from(right || "", "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

const parseToolArguments = (name, rawArguments) => {
  const schema = schemas[name];
  if (!schema) return { ok: false, error: "unknown_action_tool" };
  let parsed;
  try { parsed = typeof rawArguments === "string" ? JSON.parse(rawArguments || "{}") : rawArguments || {}; }
  catch { return { ok: false, error: "invalid_json" }; }
  const { value, error } = schema.validate(parsed, { abortEarly: false, allowUnknown: false });
  return error ? { ok: false, error: "invalid_arguments", details: error.details.map((item) => item.message) } : { ok: true, value };
};

const loadPreview = async (actionType, args, actor) => {
  if (actionType === "adjust_user_wallet" || actionType === "change_user_role") {
    const User = require("../../models/User");
    const user = await User.findOne({ email: args.userEmail }).select("userId name email role wallet").lean();
    if (!user) throw new Error("target_user_not_found");
    if (actionType === "change_user_role" && user.email === actor.email) throw new Error("self_role_change_forbidden");
    if (actionType === "adjust_user_wallet") {
      const before = { balance: user.wallet?.balance || 0, coins: user.wallet?.coins || 0 };
      const after = { balance: before.balance + args.balanceDelta, coins: before.coins + args.coinsDelta };
      if (after.balance < 0 || after.coins < 0) throw new Error("wallet_cannot_be_negative");
      return { target: { userId: user.userId, email: user.email, name: user.name }, before, after };
    }
    if (user.role === args.newRole) throw new Error("role_unchanged");
    return { target: { userId: user.userId, email: user.email, name: user.name }, before: { role: user.role }, after: { role: args.newRole } };
  }
  if (actionType === "change_order_status") {
    const JobOrder = require("../../models/JobOrder");
    const order = await JobOrder.findOne({ orderId: args.orderId }).select("orderId user status").lean();
    if (!order) throw new Error("order_not_found");
    if (order.status === args.newStatus) throw new Error("order_status_unchanged");
    return { target: { orderId: order.orderId, user: order.user }, before: { status: order.status }, after: { status: args.newStatus } };
  }
  if (actionType === "update_tender_field") {
    const Tender = require("../../models/Tender");
    const tender = await Tender.findOne({ tenderId: args.tenderId }).select(`tenderId ${args.field}`).lean();
    if (!tender) throw new Error("tender_not_found");
    if (String(tender[args.field] ?? "") === String(args.value)) throw new Error("tender_value_unchanged");
    return { target: { tenderId: tender.tenderId, field: args.field }, before: { [args.field]: tender[args.field] ?? null }, after: { [args.field]: args.value } };
  }
  if (actionType === "set_migration_status") {
    const CompanyMigration = require("../../models/CompanyMigration");
    const migration = await CompanyMigration.findOne({ egpEmail: args.egpEmail }).select("_id companyName egpEmail user isUpToDate").lean();
    if (!migration) throw new Error("migration_not_found");
    if (migration.isUpToDate === args.completed) throw new Error("migration_status_unchanged");
    return { target: { migrationId: migration._id, companyName: migration.companyName, egpEmail: migration.egpEmail }, before: { completed: migration.isUpToDate }, after: { completed: args.completed } };
  }
  if (actionType === "set_promo_status") {
    const PromoCode = require("../../models/PromoCode");
    const promo = await PromoCode.findOne({ code: args.code }).select("_id code name isValidate").lean();
    if (!promo) throw new Error("promo_not_found");
    if (promo.isValidate === args.active) throw new Error("promo_status_unchanged");
    return { target: { promoId: promo._id, code: promo.code, name: promo.name }, before: { active: promo.isValidate }, after: { active: args.active } };
  }
  throw new Error("unsupported_action");
};

const proposeAdminAction = async (toolName, rawArguments, actor) => {
  if (actor?.role !== "admin") return { ok: false, error: "forbidden" };
  const validated = parseToolArguments(toolName, rawArguments);
  if (!validated.ok) return validated;
  const actionType = toolToAction[toolName];
  try {
    const activeProposalCount = await PendingAdminAction.countDocuments({
      adminEmail: actor.email,
      status: "pending",
      expiresAt: { $gt: new Date() },
    });
    if (activeProposalCount >= 5) throw new Error("too_many_pending_actions");
    const preview = await loadPreview(actionType, validated.value, actor);
    const actionId = crypto.randomUUID();
    const confirmationCode = String(crypto.randomInt(100000, 1000000));
    const expiresAt = new Date(Date.now() + ACTION_TTL_MS);
    await PendingAdminAction.create({
      actionId,
      adminUserId: Number(actor.userId),
      adminEmail: actor.email,
      actionType,
      arguments: validated.value,
      preview,
      confirmationHash: hashConfirmation(actionId, confirmationCode),
      expiresAt,
    });
    return { ok: true, actionId, confirmationCode, expiresAt, actionType, preview, reason: validated.value.reason };
  } catch (error) {
    return { ok: false, error: error.message || "proposal_failed" };
  }
};

const applyAction = async (pending, session) => {
  const args = pending.arguments;
  const preview = pending.preview;
  if (pending.actionType === "adjust_user_wallet") {
    const User = require("../../models/User");
    return User.findOneAndUpdate(
      { email: pending.targetEmail || preview.target.email, "wallet.balance": preview.before.balance, "wallet.coins": preview.before.coins },
      { $inc: { "wallet.balance": args.balanceDelta, "wallet.coins": args.coinsDelta } },
      { new: true, session, runValidators: true }
    ).select("userId email wallet").lean();
  }
  if (pending.actionType === "change_user_role") {
    const User = require("../../models/User");
    return User.findOneAndUpdate({ email: preview.target.email, role: preview.before.role }, { $set: { role: preview.after.role, refreshTokens: [] } }, { new: true, session, runValidators: true }).select("userId email role").lean();
  }
  if (pending.actionType === "change_order_status") {
    const JobOrder = require("../../models/JobOrder");
    return JobOrder.findOneAndUpdate({ orderId: preview.target.orderId, status: preview.before.status }, { $set: { status: preview.after.status } }, { new: true, session, runValidators: true }).select("orderId user status").lean();
  }
  if (pending.actionType === "update_tender_field") {
    const Tender = require("../../models/Tender");
    const field = preview.target.field;
    const updated = await Tender.findOneAndUpdate(
      { tenderId: preview.target.tenderId, [field]: preview.before[field] },
      { $set: { [field]: preview.after[field] } },
      { new: true, session, runValidators: true }
    ).select(`tenderId ${field}`).lean();
    if (updated && ["organization", "locationDistrict"].includes(field)) {
      const LiveTender = require("../../models/LiveTender");
      await LiveTender.updateOne(
        { tenderId: preview.target.tenderId },
        { $set: { [field]: preview.after[field] } },
        { session, runValidators: true }
      );
    }
    return updated;
  }
  if (pending.actionType === "set_migration_status") {
    const CompanyMigration = require("../../models/CompanyMigration");
    return CompanyMigration.findOneAndUpdate({ _id: preview.target.migrationId, isUpToDate: preview.before.completed }, { $set: { isUpToDate: preview.after.completed } }, { new: true, session, runValidators: true }).select("_id egpEmail isUpToDate").lean();
  }
  if (pending.actionType === "set_promo_status") {
    const PromoCode = require("../../models/PromoCode");
    return PromoCode.findOneAndUpdate({ _id: preview.target.promoId, isValidate: preview.before.active }, { $set: { isValidate: preview.after.active } }, { new: true, session, runValidators: true }).select("_id code isValidate").lean();
  }
  throw new Error("unsupported_action");
};

const confirmAdminAction = async ({ actionId, confirmationCode, actor }) => {
  if (actor?.role !== "admin") return { ok: false, error: "forbidden" };
  const pending = await PendingAdminAction.findOne({ actionId, adminEmail: actor.email }).select("+confirmationHash");
  if (!pending) return { ok: false, error: "action_not_found" };
  if (pending.status !== "pending") return { ok: false, error: `action_${pending.status}` };
  if (pending.expiresAt <= new Date()) {
    pending.status = "expired";
    await pending.save();
    return { ok: false, error: "action_expired" };
  }
  if (!safeEqual(pending.confirmationHash, hashConfirmation(actionId, confirmationCode))) {
    const attempted = await PendingAdminAction.findOneAndUpdate(
      { _id: pending._id, status: "pending", confirmationAttempts: { $lt: 5 } },
      { $inc: { confirmationAttempts: 1 } },
      { new: true }
    );
    if (attempted?.confirmationAttempts >= 5) {
      await PendingAdminAction.updateOne(
        { _id: pending._id, status: "pending" },
        { $set: { status: "failed", failureReason: "confirmation_attempts_exceeded" } }
      );
      return { ok: false, error: "confirmation_attempts_exceeded" };
    }
    return { ok: false, error: "invalid_confirmation_code" };
  }

  const claimed = await PendingAdminAction.findOneAndUpdate(
    { _id: pending._id, status: "pending" },
    { $set: { status: "executing", confirmedAt: new Date() } },
    { new: true }
  );
  if (!claimed) return { ok: false, error: "action_already_claimed" };

  const session = await mongoose.startSession();
  try {
    let updated;
    await session.withTransaction(async () => {
      updated = await applyAction(claimed, session);
      if (!updated) throw new Error("target_changed_since_preview");
      await AdminActionAudit.create([{
        actionId: claimed.actionId,
        actor: { userId: actor.userId, email: actor.email, role: actor.role },
        actionType: claimed.actionType,
        target: claimed.preview.target,
        before: claimed.preview.before,
        after: claimed.preview.after,
        reason: claimed.arguments.reason,
      }], { session });
      await PendingAdminAction.updateOne({ _id: claimed._id, status: "executing" }, { $set: { status: "executed", executedAt: new Date() } }, { session });
    });
    return { ok: true, actionId: claimed.actionId, actionType: claimed.actionType, target: claimed.preview.target, before: claimed.preview.before, after: claimed.preview.after };
  } catch (error) {
    await PendingAdminAction.updateOne({ _id: claimed._id, status: "executing" }, { $set: { status: "failed", failureReason: error.message } });
    return { ok: false, error: error.message || "execution_failed" };
  } finally {
    await session.endSession();
  }
};

const parseConfirmationMessage = (message) => {
  const match = /^\s*CONFIRM\s+([0-9a-f-]{36})\s+(\d{6})\s*$/i.exec(String(message || ""));
  return match ? { actionId: match[1].toLowerCase(), confirmationCode: match[2] } : null;
};

const formatProposal = (result, language = "bn") => {
  const bn = language === "bn";
  if (!result.ok) return bn ? `Action proposal তৈরি করা যায়নি: ${result.error}` : `Could not create action proposal: ${result.error}`;
  return [
    bn ? "## পরিবর্তনের অনুমোদন প্রয়োজন" : "## Change confirmation required",
    `${bn ? "Action" : "Action"}: ${result.actionType}`,
    `${bn ? "Target" : "Target"}: ${JSON.stringify(result.preview.target)}`,
    `${bn ? "বর্তমান" : "Before"}: ${JSON.stringify(result.preview.before)}`,
    `${bn ? "পরিবর্তনের পর" : "After"}: ${JSON.stringify(result.preview.after)}`,
    `${bn ? "কারণ" : "Reason"}: ${result.reason}`,
    `${bn ? "মেয়াদ" : "Expires"}: ${result.expiresAt.toISOString()}`,
    "",
    bn ? "পরিবর্তনটি নিশ্চিত করতে হুবহু লিখুন:" : "To confirm, send exactly:",
    `CONFIRM ${result.actionId} ${result.confirmationCode}`,
    "",
    bn ? "এই confirmation code একবারই ব্যবহার করা যাবে।" : "This confirmation code can only be used once.",
  ].join("\n");
};

const formatExecutionResult = (result, language = "bn") => {
  const bn = language === "bn";
  if (!result.ok) return bn ? `পরিবর্তন সম্পন্ন হয়নি: ${result.error}` : `The change was not completed: ${result.error}`;
  return [
    bn ? "## পরিবর্তন সফল হয়েছে" : "## Change completed",
    `Action ID: ${result.actionId}`,
    `${bn ? "Action" : "Action"}: ${result.actionType}`,
    `${bn ? "Target" : "Target"}: ${JSON.stringify(result.target)}`,
    `${bn ? "আগে" : "Before"}: ${JSON.stringify(result.before)}`,
    `${bn ? "এখন" : "After"}: ${JSON.stringify(result.after)}`,
    bn ? "Audit log সংরক্ষিত হয়েছে।" : "An audit record was stored.",
  ].join("\n");
};

const listAdminActionAudits = async (actor, { page = 1, limit = 20, actionType } = {}) => {
  if (actor?.role !== "admin") throw new Error("forbidden");
  const safePage = Math.min(Math.max(Number(page) || 1, 1), 1000);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const filter = actionType ? { actionType: String(actionType) } : {};
  const skip = (safePage - 1) * safeLimit;
  const [total, records] = await Promise.all([
    AdminActionAudit.countDocuments(filter),
    AdminActionAudit.find(filter).sort({ executedAt: -1 }).skip(skip).limit(safeLimit).lean(),
  ]);
  return { total, page: safePage, limit: safeLimit, hasMore: skip + records.length < total, records };
};

const listPendingAdminActions = async (actor, { page = 1, limit = 20 } = {}) => {
  if (actor?.role !== "admin") throw new Error("forbidden");
  const safePage = Math.min(Math.max(Number(page) || 1, 1), 1000);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const filter = { adminEmail: actor.email, status: "pending", expiresAt: { $gt: new Date() } };
  const skip = (safePage - 1) * safeLimit;
  const [total, records] = await Promise.all([
    PendingAdminAction.countDocuments(filter),
    PendingAdminAction.find(filter).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
  ]);
  return { total, page: safePage, limit: safeLimit, hasMore: skip + records.length < total, records };
};

const cancelPendingAdminAction = async (actionId, actor) => {
  if (actor?.role !== "admin") throw new Error("forbidden");
  const cancelled = await PendingAdminAction.findOneAndUpdate(
    { actionId, adminEmail: actor.email, status: "pending" },
    { $set: { status: "cancelled" } },
    { new: true }
  ).select("actionId actionType status").lean();
  if (!cancelled) throw new Error("pending_action_not_found");
  return cancelled;
};

module.exports = {
  ADMIN_ACTION_PROPOSAL_TOOLS,
  ADMIN_ACTION_TOOL_NAMES: new Set(ADMIN_ACTION_PROPOSAL_TOOLS.map((tool) => tool.function.name)),
  proposeAdminAction,
  confirmAdminAction,
  parseToolArguments,
  parseConfirmationMessage,
  formatProposal,
  formatExecutionResult,
  hashConfirmation,
  safeEqual,
  listAdminActionAudits,
  listPendingAdminActions,
  cancelPendingAdminAction,
  ACTION_TTL_MS,
};
