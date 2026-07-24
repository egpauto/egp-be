const test = require("node:test");
const assert = require("node:assert/strict");
const { composeSystemPrompt } = require("../services/ai/prompt.service");

// Locks in the ordering that makes the admin prompt prefix cacheable: the
// static ADMIN_TOOL_INSTRUCTIONS must sit right after SYSTEM_PROMPT and BEFORE
// any dynamic per-turn block, so OpenAI can cache the full static prefix.
test("admin prompt places tool instructions in the static prefix, before dynamic blocks", () => {
  const adminPrompt = composeSystemPrompt({
    dynamicStatsPrompt: "ZZZ_DYNAMIC_STATS_MARKER",
    userSpecificContext: "ZZZ_USER_CONTEXT_MARKER",
    dynamicQueryContext: "",
    specificTenderContext: "",
    isAdmin: true,
  });

  // ADMIN_TOOL_INSTRUCTIONS is present for admins.
  const toolIdx = adminPrompt.indexOf("ADMIN COPILOT TOOLS");
  assert.ok(toolIdx > -1, "ADMIN_TOOL_INSTRUCTIONS should be present for admins");

  // ...and it precedes the dynamic blocks (so it is part of the cached prefix).
  const dynStatsIdx = adminPrompt.indexOf("ZZZ_DYNAMIC_STATS_MARKER");
  const dynUserIdx = adminPrompt.indexOf("ZZZ_USER_CONTEXT_MARKER");
  assert.ok(dynStatsIdx > -1 && dynUserIdx > -1, "dynamic markers should be present");
  assert.ok(toolIdx < dynStatsIdx, "tool instructions must precede dynamic stats");
  assert.ok(toolIdx < dynUserIdx, "tool instructions must precede user context");
});

test("non-admin prompt omits admin tool instructions", () => {
  const userPrompt = composeSystemPrompt({
    dynamicStatsPrompt: "ZZZ_DYNAMIC_STATS_MARKER",
    isAdmin: false,
  });
  assert.equal(userPrompt.indexOf("ADMIN COPILOT TOOLS"), -1);
  assert.ok(userPrompt.includes("ZZZ_DYNAMIC_STATS_MARKER"));
});
