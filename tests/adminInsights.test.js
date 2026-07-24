const test = require("node:test");
const assert = require("node:assert/strict");

const {
  createDateRange,
  percentChange,
  toCsv,
  REPORT_TYPES,
  MAX_EXPORT_ROWS,
} = require("../services/adminInsights.service");

test("management date ranges are bounded and reject reversed dates", () => {
  const range = createDateRange("2026-07-01", "2026-07-10");
  assert.equal(range.start.toISOString(), "2026-07-01T00:00:00.000Z");
  assert.equal(range.end.toISOString(), "2026-07-10T23:59:59.999Z");
  assert.throws(() => createDateRange("2026-07-11", "2026-07-10"), /invalid_date_range/);
});

test("comparison percentages handle empty baselines deterministically", () => {
  assert.equal(percentChange(0, 0), 0);
  assert.equal(percentChange(5, 0), 100);
  assert.equal(percentChange(15, 10), 50);
  assert.equal(percentChange(5, 10), -50);
});

test("CSV generation escapes formulas, commas, quotes, and line breaks as data", () => {
  const csv = toCsv(
    [{ key: "name", label: "Name" }, { key: "note", label: "Note" }],
    [{ name: "Example, Ltd", note: 'He said "hello"\nnext' }, { name: "=HYPERLINK(\"bad\")", note: "safe" }]
  );
  assert.match(csv, /"Example, Ltd"/);
  assert.match(csv, /"He said ""hello""\nnext"/);
  assert.match(csv, /'=HYPERLINK/);
});

test("report exports expose only recognized bounded report types", () => {
  assert.deepEqual([...REPORT_TYPES].sort(), ["migrations", "orders", "payments", "tenders", "users"]);
  assert.equal(MAX_EXPORT_ROWS, 5000);
});