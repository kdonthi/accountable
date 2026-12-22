import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { Link } from "react-router-dom";
import { LateBadge } from "../../components/Badge";
import { OrgName } from "../../components/OrgName";
import { money, shortDate, shortMoney } from "../../lib/format";
import { STAGE_COLOR, STAGE_LABEL, STAGES, USUAL_PROBABILITY } from "../../lib/stages";
import type { Deal, Stage } from "../../lib/types";
import { columnTotals, moveCard, type Columns } from "./totals";

// dnd-kit is used only in this file, so the rest of the app doesn't depend on it.

interface BoardProps {
  columns: Columns;
  today?: string;
  onDrop: (dealId: number, stage: Stage, columns: Columns) => void;
  onAdd: (stage: Stage) => void;
}

const COLUMN_PREFIX = "column:";

function stageOf(columns: Columns, id: string | number): Stage | undefined {
  if (typeof id === "string" && id.startsWith(COLUMN_PREFIX)) return id.slice(COLUMN_PREFIX.length) as Stage;
  return STAGES.find((s) => columns[s].some((d) => d.id === Number(id)));
}

/** The pipeline board: drag a card between columns or within one (PIPE-2, PIPE-3), by mouse or keyboard. */
export function Board({ columns, today, onDrop, onAdd }: BoardProps) {
  const [active, setActive] = useState<Deal | null>(null);
  const [overStage, setOverStage] = useState<Stage | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragStart = ({ active: a }: DragStartEvent) => {
    const stage = stageOf(columns, a.id);
    setActive(stage ? columns[stage].find((d) => d.id === Number(a.id)) ?? null : null);
  };

  // While dragging, only note which column is under the card. Cards move when dropped, so the
  // layout stays still during a drag and can't flip a card between two columns forever.
  const onDragOver = ({ over }: DragOverEvent) => {
    const stage = over ? stageOf(columns, over.id) ?? null : null;
    setOverStage((current) => (current === stage ? current : stage));
  };

  const onDragEnd = ({ active: a, over }: DragEndEvent) => {
    setActive(null);
    setOverStage(null);
    const id = Number(a.id);
    const from = stageOf(columns, id);
    const to = over ? stageOf(columns, over.id) : undefined;
    if (!from || !to) return;
    const overIndex = columns[to].findIndex((d) => d.id === Number(over!.id));
    const index = overIndex < 0 ? columns[to].length : overIndex;
    const currentIndex = columns[from].findIndex((d) => d.id === id);
    if (from === to && (overIndex < 0 ? currentIndex === columns[to].length - 1 : overIndex === currentIndex)) return;
    onDrop(id, to, moveCard(columns, id, to, index, today));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setActive(null);
        setOverStage(null);
      }}
      accessibility={{
        announcements: {
          onDragStart: ({ active: a }) => `Picked up ${cardName(columns, a.id)}.`,
          onDragOver: ({ active: a, over }) =>
            over ? `${cardName(columns, a.id)} is over ${STAGE_LABEL[stageOf(columns, over.id) ?? "new"]}.` : "",
          onDragEnd: ({ active: a, over }) =>
            over ? `${cardName(columns, a.id)} dropped in ${STAGE_LABEL[stageOf(columns, over.id) ?? "new"]}.` : "Move cancelled.",
          onDragCancel: () => "Move cancelled.",
        },
      }}
    >
      <div className="board">
        {STAGES.map((stage) => (
          <BoardColumn
            key={stage}
            stage={stage}
            deals={columns[stage]}
            today={today}
            highlighted={overStage === stage && stageOf(columns, active?.id ?? -1) !== stage}
            onAdd={() => onAdd(stage)}
          />
        ))}
      </div>
      <DragOverlay>{active ? <CardBody deal={active} today={today} lifted /> : null}</DragOverlay>
    </DndContext>
  );
}

function cardName(columns: Columns, id: string | number) {
  const stage = stageOf(columns, id);
  return stage ? columns[stage].find((d) => d.id === Number(id))?.name ?? "card" : "card";
}

function BoardColumn({
  stage,
  deals,
  today,
  highlighted,
  onAdd,
}: {
  stage: Stage;
  deals: Deal[];
  today?: string;
  highlighted: boolean;
  onAdd: () => void;
}) {
  const { setNodeRef } = useDroppable({ id: `${COLUMN_PREFIX}${stage}` });
  const totals = columnTotals(deals);
  const closed = stage === "won" || stage === "lost";
  return (
    <section className={`board-col${highlighted ? " over" : ""}`} aria-label={`${STAGE_LABEL[stage]} column`} data-stage={stage}>
      <header className="col-head">
        <div className="col-name">
          <span className="dot" style={{ background: STAGE_COLOR[stage] }} aria-hidden="true" />
          {STAGE_LABEL[stage]}
          <span className="col-count num" data-testid={`count-${stage}`}>
            {totals.count}
          </span>
        </div>
        <div className="col-figures">
          <span>
            Total{" "}
            <b className="num" data-testid={`total-${stage}`}>
              {shortMoney(totals.valueCents)}
            </b>
          </span>
          {closed ? (
            <span>{stage === "won" ? "All won deals" : "All lost deals"}</span>
          ) : (
            <span title={`Total value × ${USUAL_PROBABILITY[stage]}% chance of closing`}>
              Expected{" "}
              <b className="num" data-testid={`expected-${stage}`}>
                {shortMoney(totals.expectedCents)}
              </b>{" "}
              <span className="muted">at {USUAL_PROBABILITY[stage]}%</span>
            </span>
          )}
        </div>
      </header>
      <SortableContext items={deals.map((d) => d.id)} strategy={verticalListSortingStrategy}>
        <div className="col-cards" ref={setNodeRef}>
          {deals.map((deal) => (
            <SortableCard key={deal.id} deal={deal} today={today} />
          ))}
          {deals.length === 0 && <div className="col-empty">No deals here</div>}
        </div>
      </SortableContext>
      <button type="button" className="col-add" onClick={onAdd} aria-label={`Add deal in ${STAGE_LABEL[stage]}`}>
        + Add deal
      </button>
    </section>
  );
}

function SortableCard({ deal, today }: { deal: Deal; today?: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: deal.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.35 : 1 }}
      {...attributes}
      {...listeners}
      aria-roledescription="Deal card. Press space to pick up, arrow keys to move, space to drop."
      aria-label={`${deal.name}, ${money(deal.value_cents)}`}
      data-testid="deal-card"
      data-deal-id={deal.id}
    >
      <CardBody deal={deal} today={today} />
    </div>
  );
}

function CardBody({ deal, today, lifted }: { deal: Deal; today?: string; lifted?: boolean }) {
  return (
    <article className={`deal-card${lifted ? " lifted" : ""}`}>
      <Link className="card-name" to={`/deals/${deal.id}`} onClick={(e) => e.stopPropagation()} draggable={false}>
        {deal.name}
      </Link>
      <div className="card-org">
        <OrgName org={deal.organization} link={false} />
      </div>
      <div className="card-meta">
        <span className="num">{money(deal.value_cents)}</span>
        <span className={`num card-date${deal.is_late ? " late-text" : ""}`}>{shortDate(deal.close_date, today)}</span>
        {deal.is_late && <LateBadge />}
      </div>
    </article>
  );
}
