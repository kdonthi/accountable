import { describe, expect, it } from "vitest";
import type { Deal, Stage } from "../../lib/types";
import { boardTotals, columnTotals, moveCard, neighbours, toColumns } from "./totals";

function deal(id: number, stage: Stage, value: number, probability: number, position = id, late = false): Deal {
  return {
    id,
    name: `D${id}`,
    stage,
    value_cents: value,
    probability,
    probability_overridden: false,
    close_date: "2027-01-01",
    position,
    is_late: late,
    organization: { id: 1, name: "Acme", deleted: false },
    contact: { id: 1, name: "Jane" },
  };
}

const board = () =>
  toColumns([
    deal(1, "new", 1_000_000, 10),
    deal(2, "new", 2_000_000, 10, 2, true),
    deal(3, "proposal", 4_000_000, 50),
    deal(4, "won", 9_000_000, 100),
  ]);

describe("board totals (PIPE-6)", () => {
  it("adds up columns and the open board", () => {
    expect(columnTotals(board().new)).toEqual({ count: 2, valueCents: 3_000_000, expectedCents: 300_000 });
    expect(boardTotals(board())).toEqual({ openValueCents: 7_000_000, expectedCents: 2_300_000, lateCount: 1 });
  });

  it("change the moment a card moves, before the server answers", () => {
    const moved = moveCard(board(), 2, "proposal", 0, "2026-12-20");
    expect(moved.proposal.map((d) => d.id)).toEqual([2, 3]);
    expect(moved.proposal[0].probability).toBe(50);
    expect(boardTotals(moved).expectedCents).toBe(100_000 + 1_000_000 + 2_000_000);
  });

  it("winning a card takes it out of the open totals and it's no longer late", () => {
    const won = moveCard(board(), 2, "won", 0, "2026-12-20");
    expect(boardTotals(won)).toEqual({ openValueCents: 5_000_000, expectedCents: 2_100_000, lateCount: 0 });
    expect(won.won[0].close_date).toBe("2026-12-20");
  });

  it("moving within a column keeps the probability", () => {
    const moved = moveCard(board(), 1, "new", 1);
    expect(moved.new.map((d) => d.id)).toEqual([2, 1]);
    expect(moved.new[1].probability).toBe(10);
  });

  it("finds the neighbours for the move request", () => {
    const moved = moveCard(board(), 1, "proposal", 1);
    expect(neighbours(moved, "proposal", 1)).toEqual({ before_id: 3, after_id: null });
    expect(neighbours(moved, "proposal", 3)).toEqual({ before_id: null, after_id: 1 });
  });
});
