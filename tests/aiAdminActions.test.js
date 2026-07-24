const test = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_SECRET ||= "phase-3-test-secret";

const {
  ADMIN_ACTION_PROPOSAL_TOOLS,
  ADMIN_ACTION_TOOL_NAMES,
  parseToolArguments,
  parseConfirmationMessage,
  hashConfirmation,
  safeEqual,
  ACTION_TTL_MS,
} = require("../services/aiAdminActions.service");

test("Phase 3 exposes proposal tools only, never execute or confirm tools", () => {
  const names = ADMIN_ACTION_PROPOSAL_TOOLS.map((tool) => tool.function.name);
  assert.equal(names.length, 6);
  assert.equal(new Set(names).size, names.length);
  assert.equal(ADMIN_ACTION_TOOL_NAMES.size, names.length);
  assert.ok(names.every((name) => name.startsWith("propose_")));
  assert.ok(names.every((name) => !/execute|confirm|delete/i.test(name)));
});

test("wallet proposal validation requires a non-zero bounded adjustment", () => {
  const zero = parseToolArguments("propose_wallet_adjustment", {
    userEmail: "user@example.com",
    balanceDelta: 0,
    coinsDelta: 0,
    reason: "No change",
  });
  assert.equal(zero.ok, false);

  const valid = parseToolArguments("propose_wallet_adjustment", {
    userEmail: "USER@EXAMPLE.COM",
    balanceDelta: 500,
    reason: "Approved manual credit",
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.value.userEmail, "user@example.com");
  assert.equal(valid.value.coinsDelta, 0);
});

test("action validation rejects unknown fields and unsupported actions", () => {
  const injected = parseToolArguments("propose_user_role_change", {
    userEmail: "user@example.com",
    newRole: "admin",
    reason: "Approved promotion",
    arbitraryUpdate: { $set: { password: "x" } },
  });
  assert.equal(injected.ok, false);
  assert.equal(parseToolArguments("execute_database_command", {}).error, "unknown_action_tool");
});

test("confirmation parser accepts only the exact action-id and six-digit code shape", () => {
  const actionId = "123e4567-e89b-12d3-a456-426614174000";
  assert.deepEqual(parseConfirmationMessage(`CONFIRM ${actionId} 123456`), { actionId, confirmationCode: "123456" });
  assert.equal(parseConfirmationMessage(`CONFIRM ${actionId} 12345`), null);
  assert.equal(parseConfirmationMessage(`please CONFIRM ${actionId} 123456`), null);
});

test("confirmation hashes are action-bound and timing-safe comparable", () => {
  const first = hashConfirmation("action-a", "123456");
  const same = hashConfirmation("action-a", "123456");
  const otherCode = hashConfirmation("action-a", "654321");
  const otherAction = hashConfirmation("action-b", "123456");
  assert.equal(safeEqual(first, same), true);
  assert.equal(safeEqual(first, otherCode), false);
  assert.equal(safeEqual(first, otherAction), false);
  assert.equal(ACTION_TTL_MS, 10 * 60 * 1000);
});
test("pending actions enforce five confirmation attempts and a single TTL cleanup index", () => {
  const PendingAdminAction = require("../models/PendingAdminAction");
  assert.equal(PendingAdminAction.schema.path("confirmationAttempts").options.max, 5);
  const expiryIndexes = PendingAdminAction.schema
    .indexes()
    .filter(([fields]) => Object.prototype.hasOwnProperty.call(fields, "expiresAt"));
  assert.equal(expiryIndexes.length, 1);
  assert.equal(expiryIndexes[0][1].expireAfterSeconds, 24 * 60 * 60);
});

test("audit records contain before/after state and no confirmation secret", () => {
  const AdminActionAudit = require("../models/AdminActionAudit");
  assert.ok(AdminActionAudit.schema.path("before"));
  assert.ok(AdminActionAudit.schema.path("after"));
  assert.equal(AdminActionAudit.schema.path("confirmationHash"), undefined);
});
