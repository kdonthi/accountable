import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LateBadge, StageBadge } from "../components/Badge";
import { Button } from "../components/Button";
import { DeleteDialog } from "../components/DeleteDialog";
import { OrgName } from "../components/OrgName";
import { Panel } from "../components/Panel";
import { ErrorState, Loading } from "../components/States";
import { ActivityForm, Timeline } from "../components/Timeline";
import { DealForm } from "../forms/DealForm";
import { api } from "../lib/api";
import { money, shortDate } from "../lib/format";
import { useToday } from "../lib/queries";
import type { DealDetail } from "../lib/types";

/** A deal's page: details, organization, main contact and timeline (DEAL-3). */
export function DealPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const today = useToday();
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const deal = useQuery({ queryKey: ["deal", id], queryFn: () => api.get<DealDetail>(`/deals/${id}`) });

  if (deal.isLoading) return <Loading />;
  if (deal.error || !deal.data) return <ErrorState error={deal.error} retry={() => deal.refetch()} />;
  const d = deal.data;

  return (
    <>
      <Link className="back-link" to="/deals">
        ← Deals
      </Link>
      <div className="page-head">
        <div>
          <div className="eyebrow">Deal</div>
          <h1 style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {d.name} <StageBadge stage={d.stage} /> {d.is_late && <LateBadge />}
          </h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button onClick={() => setDialog("edit")}>Edit</Button>
          <Button onClick={() => setDialog("delete")}>Delete</Button>
        </div>
      </div>
      <div className="record">
        <Panel title="Details">
          <dl className="details">
            <dt>Organization</dt>
            <dd>
              <OrgName org={d.organization} />
            </dd>
            <dt>Main contact</dt>
            <dd>
              <Link className="link" to={`/contacts/${d.contact.id}`}>
                {d.contact.name}
              </Link>
            </dd>
            <dt>Stage</dt>
            <dd>
              <StageBadge stage={d.stage} />
            </dd>
            <dt>Value</dt>
            <dd className="num">{money(d.value_cents)}</dd>
            <dt>Probability</dt>
            <dd className="num">
              {d.probability}%{d.probability_overridden && <span className="muted"> (set by hand)</span>}
            </dd>
            <dt>Expected</dt>
            <dd className="num">{money((d.value_cents * d.probability) / 100)}</dd>
            <dt>{d.stage === "won" || d.stage === "lost" ? "Closed" : "Close date"}</dt>
            <dd className={`num${d.is_late ? " late-text" : ""}`}>{shortDate(d.close_date, today)}</dd>
          </dl>
        </Panel>
        <Panel title="Timeline">
          <ActivityForm target={{ deal_id: d.id }} />
          <Timeline items={d.timeline} />
        </Panel>
      </div>
      {dialog === "edit" && <DealForm existing={d} onClose={() => setDialog(null)} />}
      {dialog === "delete" && (
        <DeleteDialog kind="deal" id={d.id} onClose={() => setDialog(null)} onDeleted={() => navigate("/deals")} />
      )}
    </>
  );
}
