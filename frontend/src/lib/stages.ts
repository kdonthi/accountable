// The pipeline stages, matching the backend's stages.py, and their colours (spec Part 2 §6).

import type { Stage, Status } from "./types";

export const STAGES: Stage[] = ["new", "qualified", "proposal", "negotiation", "won", "lost"];
export const OPEN_STAGES: Stage[] = ["new", "qualified", "proposal", "negotiation"];

export const STAGE_LABEL: Record<Stage, string> = {
  new: "New",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

export const USUAL_PROBABILITY: Record<Stage, number> = {
  new: 10,
  qualified: 25,
  proposal: 50,
  negotiation: 75,
  won: 100,
  lost: 0,
};

/** One colour per stage, everywhere a stage appears. Raspberry is kept for late and overdue. */
export const STAGE_COLOR: Record<Stage, string> = {
  new: "#06D6A0",
  qualified: "#FFC145",
  proposal: "#F78C6B",
  negotiation: "#118AB2",
  won: "#047857",
  lost: "#8FA6AE",
};

/** Text on a stage colour: white only where it has enough contrast. */
export const STAGE_INK: Record<Stage, string> = {
  new: "#073B4C",
  qualified: "#073B4C",
  proposal: "#073B4C",
  negotiation: "#FFFFFF",
  won: "#FFFFFF",
  lost: "#073B4C",
};

export function isOpen(stage: Stage): boolean {
  return OPEN_STAGES.includes(stage);
}

export const STATUS_LABEL: Record<Status, string> = {
  lead: "Lead",
  qualified: "Qualified",
  customer: "Customer",
};
