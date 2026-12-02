import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../utils/inventoryHsnDates.js", import.meta.url), "utf8");
const { hsnDate, hsnToday, shiftHsnDate, isHsnEffective, isHsnSelectionValid } =
  await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);

const code = {
  id: "hsn-1", isActive: true, isDelete: false,
  effectiveFrom: "2026-08-01T00:00:00", effectiveTo: "2026-08-10T00:00:00",
};
// Reproduction: only August 1 through August 10, including both full calendar dates.
for (const [today, expected] of [
  ["2026-07-31", false], ["2026-08-01", true], ["2026-08-05", true],
  ["2026-08-10", true], ["2026-08-11", false], ["2026-11-05", false],
]) {
  assert.equal(isHsnEffective(code, today), expected, today);
  assert.equal(isHsnSelectionValid(code.id, [code], today), expected, `save on ${today}`);
}
assert.equal(isHsnEffective({ ...code, isActive: false }, "2026-08-05"), false);
assert.equal(isHsnEffective({ ...code, isDelete: true }, "2026-08-05"), false);
assert.equal(isHsnEffective({ ...code, effectiveTo: "2026-07-31" }, "2026-08-05"), false);
assert.equal(isHsnEffective({ ...code, effectiveTo: "2026-08-01" }, "2026-08-01"), false);
assert.equal(isHsnEffective({ ...code, effectiveFrom: null }, "2026-08-05"), false);
assert.equal(isHsnEffective({ ...code, effectiveTo: "2026-02-30" }, "2026-08-05"), false);
assert.equal(isHsnSelectionValid("", undefined), true); // HSN mapping is optional.
assert.equal(isHsnSelectionValid("missing", [code], "2026-08-05"), false);
assert.equal(isHsnSelectionValid(code.id, undefined, "2026-08-05"), false);
assert.equal(shiftHsnDate("2026-12-31", 1), "2027-01-01");
assert.equal(shiftHsnDate("2028-02-28", 1), "2028-02-29");
assert.equal(shiftHsnDate("2026-03-01", -1), "2026-02-28");
assert.equal(shiftHsnDate("", 1), undefined);
assert.equal(hsnDate("2026-08-10T23:59:59Z"), "2026-08-10");
assert.equal(hsnDate("2026-02-30"), "");
assert.equal(hsnToday(new Date(2026, 7, 10, 23, 59)), "2026-08-10");
console.log("HSN effective range, invalid dates, save guards, and date picker boundaries passed.");
