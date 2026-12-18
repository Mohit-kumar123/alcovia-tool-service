import { DateTime } from "luxon";
import { intervalsOverlap, isWinterBreak } from "../../src/utils/scheduling";

describe("Scheduling utilities", () => {
  it("should detect overlapping intervals", () => {
    expect(intervalsOverlap(0, 45, 30, 75)).toBe(true);
  });

  it("should allow back-to-back intervals", () => {
    expect(intervalsOverlap(0, 45, 45, 90)).toBe(false);
  });

  it.each([
    ["2026-12-29", false],
    ["2026-12-30", true],
    ["2027-01-03", true],
    ["2027-01-04", false],
  ])("should correctly classify winter break date %s", (date, expected) => {
    expect(isWinterBreak(DateTime.fromISO(date))).toBe(expected);
  });
});
