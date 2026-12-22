import { STAGE_COLOR, STAGE_LABEL, STATUS_LABEL } from "../lib/stages";
import type { Stage, Status } from "../lib/types";

export function LateBadge() {
  return <span className="badge late">Late</span>;
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`badge status-${status}`}>{STATUS_LABEL[status]}</span>;
}

export function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span className="badge stage">
      <span className="dot" style={{ background: STAGE_COLOR[stage] }} aria-hidden="true" />
      {STAGE_LABEL[stage]}
    </span>
  );
}
