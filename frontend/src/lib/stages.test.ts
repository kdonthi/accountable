import { describe, expect, it } from "vitest";
import { OPEN_STAGES, STAGE_COLOR, STAGES, USUAL_PROBABILITY } from "./stages";

describe("stages (DEAL-5)", () => {
  it("are in pipeline order", () => {
    expect(STAGES).toEqual(["new", "qualified", "proposal", "negotiation", "won", "lost"]);
    expect(OPEN_STAGES).toEqual(["new", "qualified", "proposal", "negotiation"]);
  });

  it("have the usual probabilities from the spec", () => {
    expect(USUAL_PROBABILITY).toEqual({ new: 10, qualified: 25, proposal: 50, negotiation: 75, won: 100, lost: 0 });
  });

  it("each have their own colour, and none is Raspberry", () => {
    const colours = Object.values(STAGE_COLOR).map((c) => c.toUpperCase());
    expect(new Set(colours).size).toBe(6);
    expect(colours).not.toContain("#EF476F");
  });
});
