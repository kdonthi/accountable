// Board maths, done in the browser so totals change the moment a card is dropped (PIPE-6).

import { OPEN_STAGES, STAGES, USUAL_PROBABILITY } from "../../lib/stages";
import type { Deal, Stage } from "../../lib/types";

export type Columns = Record<Stage, Deal[]>;

export function toColumns(deals: Deal[]): Columns {
  const columns = Object.fromEntries(STAGES.map((s) => [s, [] as Deal[]])) as unknown as Columns;
  for (const deal of [...deals].sort((a, b) => a.position - b.position || a.id - b.id)) columns[deal.stage].push(deal);
  return columns;
}

export function expectedCents(deals: Deal[]): number {
  return Math.floor(deals.reduce((sum, d) => sum + d.value_cents * d.probability, 0) / 100);
}

export function columnTotals(deals: Deal[]) {
  return {
    count: deals.length,
    valueCents: deals.reduce((sum, d) => sum + d.value_cents, 0),
    expectedCents: expectedCents(deals),
  };
}

export function boardTotals(columns: Columns) {
  const open = OPEN_STAGES.flatMap((s) => columns[s]);
  return {
    openValueCents: open.reduce((sum, d) => sum + d.value_cents, 0),
    expectedCents: expectedCents(open),
    lateCount: open.filter((d) => d.is_late).length,
  };
}

/**
 * Move a card to `toStage` at `index`, as it will look once saved: a new stage takes its usual
 * probability, and Won or Lost are no longer late (DEAL-6, DEAL-7).
 */
export function moveCard(columns: Columns, dealId: number, toStage: Stage, index: number, today?: string): Columns {
  const fromStage = (Object.keys(columns) as Stage[]).find((s) => columns[s].some((d) => d.id === dealId));
  if (!fromStage) return columns;
  const card = columns[fromStage].find((d) => d.id === dealId)!;
  const moved: Deal =
    fromStage === toStage
      ? card
      : {
          ...card,
          stage: toStage,
          probability: USUAL_PROBABILITY[toStage],
          probability_overridden: false,
          close_date: (toStage === "won" || toStage === "lost") && today ? today : card.close_date,
          is_late: OPEN_STAGES.includes(toStage) ? card.is_late : false,
        };
  const next = { ...columns, [fromStage]: columns[fromStage].filter((d) => d.id !== dealId) } as Columns;
  const target = [...next[toStage]];
  target.splice(Math.max(0, Math.min(index, target.length)), 0, moved);
  next[toStage] = target;
  return next;
}

/** The cards either side of a deal in its column, as the move endpoint wants them. */
export function neighbours(columns: Columns, stage: Stage, dealId: number) {
  const list = columns[stage];
  const at = list.findIndex((d) => d.id === dealId);
  return { before_id: at > 0 ? list[at - 1].id : null, after_id: at < list.length - 1 ? list[at + 1].id : null };
}
