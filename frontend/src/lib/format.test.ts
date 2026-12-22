import { describe, expect, it } from "vitest";
import { followUpLabel, money, parseMoney, relativeTime, shortDate, shortMoney } from "./format";

describe("money (UI-4)", () => {
  it("shows whole dollars with the currency", () => {
    expect(money(1_250_000)).toBe("$12,500");
    expect(money(0)).toBe("$0");
  });

  it("shortens big figures", () => {
    expect(shortMoney(120_000_000)).toBe("$1.2M");
    expect(shortMoney(37_100_000)).toBe("$371K");
    expect(shortMoney(4_150_000)).toBe("$41.5K");
    expect(shortMoney(200_000_000)).toBe("$2M");
    expect(shortMoney(95_000)).toBe("$950");
  });

  it("reads what people type", () => {
    expect(parseMoney("12,500")).toBe(1_250_000);
    expect(parseMoney("$12500.50")).toBe(1_250_050);
    expect(parseMoney("abc")).toBeNull();
    expect(parseMoney("")).toBeNull();
  });
});

describe("dates", () => {
  it("leaves out this year", () => {
    expect(shortDate("2026-12-30", "2026-12-20")).toBe("Dec 30");
    expect(shortDate("2027-01-15", "2026-12-20")).toBe("Jan 15, 2027");
  });

  it("describes follow-ups", () => {
    expect(followUpLabel("2026-12-17", "2026-12-20")).toBe("3 days overdue");
    expect(followUpLabel("2026-12-19", "2026-12-20")).toBe("1 day overdue");
    expect(followUpLabel("2026-12-20", "2026-12-20")).toBe("Due today");
    expect(followUpLabel("2026-12-21", "2026-12-20")).toBe("Due tomorrow");
    expect(followUpLabel("2026-12-22", "2026-12-20")).toBe("Due Tue, Dec 22");
  });
});

describe("relative times", () => {
  const now = new Date(2026, 11, 20, 14, 0);
  it("are friendly when recent and show the year when it isn't this year", () => {
    expect(relativeTime(new Date(2026, 11, 20, 12, 0).toISOString(), now)).toBe("2 hours ago");
    expect(relativeTime(new Date(2026, 11, 19, 9, 0).toISOString(), now)).toBe("Yesterday");
    expect(relativeTime(new Date(2026, 11, 4, 9, 0).toISOString(), now)).toBe("Dec 4");
    expect(relativeTime(new Date(2025, 11, 20, 9, 0).toISOString(), now)).toBe("Dec 20, 2025");
  });
});
