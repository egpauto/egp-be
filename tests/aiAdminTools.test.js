const test = require("node:test");
const assert = require("node:assert/strict");

const {
  ADMIN_READ_TOOLS,
  ADMIN_READ_TOOL_NAMES,
  executeAdminReadTool,
  validateArguments,
  formatAdminToolResult,
  MAX_RESULTS,
} = require("../services/aiAdminTools.service");

test("admin read tool registry exposes unique read-only functions", () => {
  const names = ADMIN_READ_TOOLS.map((tool) => tool.function.name);
  // 11 granular + 2 composite (get_user_overview, get_platform_overview)
  assert.equal(names.length, 13);
  assert.equal(new Set(names).size, names.length);
  assert.equal(ADMIN_READ_TOOL_NAMES.size, names.length);
  assert.ok(names.every((name) => !/update|delete|credit|suspend|assign/i.test(name)));
  assert.ok(ADMIN_READ_TOOLS.every((tool) => tool.type === "function"));
  assert.ok(names.includes("get_user_overview"));
  assert.ok(names.includes("get_platform_overview"));
});

test("composite tools are registered with safe defaults", () => {
  const overview = validateArguments("get_user_overview", {});
  assert.equal(overview.ok, true);
  assert.equal(overview.value.activeWithinDays, 30);
  assert.equal(overview.value.status, "all");
  assert.equal(overview.value.page, 1);
  assert.equal(overview.value.limit, 10);

  const platform = validateArguments("get_platform_overview", {});
  assert.equal(platform.ok, true);
  assert.equal(platform.value.activeWithinDays, 30);

  // Composites reject unknown fields (no $set / arbitrary injection).
  const injected = validateArguments("get_user_overview", { $where: "true" });
  assert.equal(injected.ok, false);
  assert.equal(injected.error, "invalid_arguments");
});

test("composite tool formatters render labelled output without an OpenAI follow-up", () => {
  const overviewOut = formatAdminToolResult(
    "get_user_overview",
    {
      ok: true,
      data: {
        totalUsers: 5,
        activityDefinition: { activeWithinDays: 30 },
        activeCount: 2,
        inactiveCount: 2,
        neverActiveCount: 1,
        roleBreakdown: [{ key: "admin", count: 1 }],
        districtBreakdown: [{ key: "Dhaka", count: 2 }],
        users: [],
      },
    },
    "en"
  );
  assert.match(overviewOut, /User overview/);
  assert.match(overviewOut, /Total users: 5/);
  assert.match(overviewOut, /Active: 2 \| Inactive: 2 \| Never active: 1/);
  assert.match(overviewOut, /tracked activity within the last 30 days/);

  const platformOut = formatAdminToolResult(
    "get_platform_overview",
    {
      ok: true,
      data: {
        users: 10,
        liveTenders: 4,
        orders: 7,
        pendingMigrations: 1,
        payments: { count: 2, amount: 500 },
        backlog: { pendingOrders: 3, pendingMigrations: 1, incompleteProfiles: 2 },
        activity: { activeWithinDays: 30, active: 6, total: 10 },
        ordersByStatus: [{ key: "waiting", count: 3 }],
        paymentsByType: [],
      },
    },
    "en"
  );
  assert.match(platformOut, /Platform overview/);
  assert.match(platformOut, /Total users: 10/);
  assert.match(platformOut, /Active users: 6\/10/);
});

test("search validation applies safe defaults and the bounded result limit", () => {
  const valid = validateArguments("search_users", JSON.stringify({ district: "Dhaka" }));
  assert.equal(valid.ok, true);
  assert.equal(valid.value.page, 1);
  assert.equal(valid.value.limit, 10);
  assert.equal(MAX_RESULTS, 20);

  const excessiveAlertRows = validateArguments("get_operational_alerts", { limit: MAX_RESULTS + 1 });
  assert.equal(excessiveAlertRows.ok, false);

  const excessive = validateArguments("search_users", JSON.stringify({ limit: MAX_RESULTS + 1 }));
  assert.equal(excessive.ok, false);
  assert.equal(excessive.error, "invalid_arguments");

  const activity = validateArguments("get_user_activity_status", {});
  assert.equal(activity.ok, true);
  assert.equal(activity.value.status, "all");
  assert.equal(activity.value.activeWithinDays, 30);
  assert.equal(activity.value.page, 1);
  assert.equal(activity.value.limit, 10);
});

test("validation rejects malformed JSON and unknown query properties", () => {
  assert.deepEqual(validateArguments("search_users", "{"), { ok: false, error: "invalid_json" });
  const unknown = validateArguments("get_user_statistics", { arbitraryMongoFilter: { $where: "true" } });
  assert.equal(unknown.ok, false);
  assert.equal(unknown.error, "invalid_arguments");
  assert.equal(validateArguments("drop_database", {}).error, "unknown_tool");
});

test("non-admin execution is denied before any model is loaded or queried", async () => {
  const result = await executeAdminReadTool("get_user_statistics", {}, { role: "user" });
  assert.deepEqual(result, { ok: false, error: "forbidden" });
  const overviewDenied = await executeAdminReadTool("get_user_overview", {}, { role: "user" });
  assert.deepEqual(overviewDenied, { ok: false, error: "forbidden" });
});

test("local formatter produces bounded operational output without an OpenAI follow-up", () => {
  const output = formatAdminToolResult(
    "get_user_statistics",
    { ok: true, data: { total: 3, breakdown: [{ key: "Dhaka", count: 2 }, { key: "Khulna", count: 1 }] } },
    "bn"
  );
  assert.match(output, /ব্যবহারকারী পরিসংখ্যান/);
  assert.match(output, /Dhaka: 2/);
  assert.match(output, /Khulna: 1/);
});

test("formatter labels filtered totals and explains activity semantics", () => {
  const filtered = formatAdminToolResult(
    "get_user_statistics",
    { ok: true, data: { total: 26, filters: { role: "admin", groupBy: "none" } } },
    "en"
  );
  assert.match(filtered, /Applied filters: role=admin/);

  const activity = formatAdminToolResult(
    "get_user_activity_status",
    { ok: true, data: { total: 100, active: 40, inactive: 60, neverActive: 10, activeWithinDays: 30, records: [] } },
    "en"
  );
  assert.match(activity, /tracked activity within the last 30 days/);
  assert.match(activity, /Active: 40/);
  assert.match(activity, /Inactive: 60/);
  assert.match(activity, /Never active: 10/);
});
