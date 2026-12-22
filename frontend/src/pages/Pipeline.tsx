import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Button } from "../components/Button";
import { ErrorState, Loading } from "../components/States";
import { useToast } from "../components/Toasts";
import { DealForm } from "../forms/DealForm";
import { api } from "../lib/api";
import { shortMoney } from "../lib/format";
import { useRefreshAll, useToday } from "../lib/queries";
import { OPEN_STAGES, STAGE_COLOR, STAGE_LABEL, USUAL_PROBABILITY } from "../lib/stages";
import type { Pipeline as PipelineData, Stage } from "../lib/types";
import { Board } from "./pipeline/Board";
import { boardTotals, columnTotals, neighbours, toColumns, type Columns } from "./pipeline/totals";

/** The pipeline board (PIPE-1 to PIPE-7), laid out as in mockup 4. */
export function Pipeline() {
  const today = useToday();
  const toast = useToast();
  const refresh = useRefreshAll();
  const [adding, setAdding] = useState<Stage | null>(null);
  const [columns, setColumns] = useState<Columns | null>(null);
  const beforeDrop = useRef<Columns | null>(null);

  const board = useQuery({ queryKey: ["pipeline"], queryFn: () => api.get<PipelineData>("/pipeline") });
  useEffect(() => {
    if (board.data) setColumns(toColumns(board.data.columns.flatMap((c) => c.deals)));
  }, [board.data]);

  const move = useMutation({
    mutationFn: ({ id, stage, next }: { id: number; stage: Stage; next: Columns }) =>
      api.post(`/deals/${id}/move`, { stage, ...neighbours(next, stage, id) }),
    onSuccess: () => refresh(),
    onError: async () => {
      // Show the board as saved, so a failed move goes back and moves that worked stay.
      const saved = await board.refetch();
      if (saved.data) setColumns(toColumns(saved.data.columns.flatMap((c) => c.deals)));
      else if (beforeDrop.current) setColumns(beforeDrop.current);
      toast("Couldn't save that move. The card is back where it was.", true);
    },
  });

  if (board.isLoading || (!columns && !board.error)) return <Loading label="Loading the pipeline" />;
  if (board.error || !columns) return <ErrorState error={board.error} retry={() => board.refetch()} />;

  const totals = boardTotals(columns);

  return (
    <>
      <div className="page-head">
        <h1>Pipeline</h1>
        <Button variant="primary" onClick={() => setAdding("new")}>
          + Add deal
        </Button>
      </div>
      <section className="panel pipeline-summary" aria-label="Pipeline totals">
        <div className="summary-row">
          <div className="summary-figures">
            <span>
              <span className="big num" data-testid="board-open-value">
                {shortMoney(totals.openValueCents)}
              </span>{" "}
              <span className="muted">open value</span>
            </span>
            <span>
              <span className="big num" data-testid="board-expected">
                {shortMoney(totals.expectedCents)}
              </span>{" "}
              <span className="muted">expected revenue</span>
            </span>
            <span>
              <span className="big num late-text" data-testid="board-late">
                {totals.lateCount}
              </span>{" "}
              <span className="muted">late</span>
            </span>
          </div>
          <span className="muted small">Open deals only · Won and Lost are shown in their columns below</span>
        </div>
        <StageBar columns={columns} />
        <p className="muted small">
          Expected revenue is each deal's value × its chance of closing:{" "}
          {OPEN_STAGES.map((s) => `${STAGE_LABEL[s]} ${USUAL_PROBABILITY[s]}%`).join(", ")}.
        </p>
      </section>
      <Board
        columns={columns}
        today={today}
        onAdd={setAdding}
        onDrop={(id, stage, next) => {
          beforeDrop.current = columns;
          setColumns(next);
          move.mutate({ id, stage, next });
        }}
      />
      {adding && <DealForm defaultStage={adding} onClose={() => setAdding(null)} />}
    </>
  );
}

/** One bar splitting the open value by stage, with names and values written underneath. */
function StageBar({ columns }: { columns: Columns }) {
  const open = OPEN_STAGES.map((stage) => ({ stage, ...columnTotals(columns[stage]) }));
  const total = open.reduce((sum, s) => sum + s.valueCents, 0) || 1;
  return (
    <div className="stage-bar" role="img" aria-label="Open value by stage">
      {open.map((s) =>
        s.valueCents > 0 ? (
          <div key={s.stage} className="stage-seg" style={{ flexGrow: s.valueCents / total }}>
            <div className="stage-fill" style={{ background: STAGE_COLOR[s.stage] }} />
            <div className="stage-label">
              <span className="dot" style={{ background: STAGE_COLOR[s.stage] }} aria-hidden="true" />
              <strong>{STAGE_LABEL[s.stage]}</strong>
            </div>
            <div className="stage-value num muted">
              {shortMoney(s.valueCents)} · {Math.round((100 * s.valueCents) / total)}%
            </div>
          </div>
        ) : null,
      )}
    </div>
  );
}
