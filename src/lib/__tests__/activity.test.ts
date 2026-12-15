import { describe, expect, it } from "vitest";
import { bestStreak, currentStreak, dayKey, lastDays, recordAnswers } from "../activity";

const NOON = new Date("2026-12-15T12:00:00").getTime();
const DAY = 86_400_000;

describe("activity", () => {
  it("records answers per local day", () => {
    const a = recordAnswers(recordAnswers({}, 2, NOON), 3, NOON);
    expect(a).toEqual({ "2026-12-15": 5 });
  });
  it("counts the current streak, not broken until the day ends", () => {
    const a = { [dayKey(NOON - DAY)]: 1, [dayKey(NOON - 2 * DAY)]: 4 };
    expect(currentStreak(a, NOON)).toBe(2);
    expect(currentStreak({ ...a, [dayKey(NOON)]: 1 }, NOON)).toBe(3);
    expect(currentStreak({ [dayKey(NOON - 3 * DAY)]: 1 }, NOON)).toBe(0);
  });
  it("finds the best streak", () => {
    expect(
      bestStreak({
        "2026-12-01": 1,
        "2026-12-02": 1,
        "2026-12-03": 1,
        "2026-12-10": 1,
      }),
    ).toBe(3);
    expect(bestStreak({})).toBe(0);
  });
  it("returns the last n days oldest first", () => {
    const days = lastDays({ [dayKey(NOON)]: 7 }, 3, NOON);
    expect(days.map((d) => d.count)).toEqual([0, 0, 7]);
    expect(days[2].key).toBe("2026-12-15");
  });
});
