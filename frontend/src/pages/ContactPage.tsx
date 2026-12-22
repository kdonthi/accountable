import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LateBadge, StageBadge, StatusBadge } from "../components/Badge";
import { Button } from "../components/Button";
import { DeleteDialog } from "../components/DeleteDialog";
import { OrgName } from "../components/OrgName";
import { Panel } from "../components/Panel";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { ActivityForm, Timeline } from "../components/Timeline";
import { ContactForm } from "../forms/ContactForm";
import { DealForm } from "../forms/DealForm";
import { api } from "../lib/api";
import { money } from "../lib/format";
import type { ContactDetail } from "../lib/types";

/** A contact's page: details, organization, their deals and their timeline (CON-2). */
export function ContactPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<"edit" | "delete" | "deal" | null>(null);
  const contact = useQuery({ queryKey: ["contact", id], queryFn: () => api.get<ContactDetail>(`/contacts/${id}`) });

  if (contact.isLoading) return <Loading />;
  if (contact.error || !contact.data) return <ErrorState error={contact.error} retry={() => contact.refetch()} />;
  const c = contact.data;

  return (
    <>
      <Link className="back-link" to="/contacts">
        ← Contacts
      </Link>
      <div className="page-head">
        <div>
          <div className="eyebrow">{c.job_title || "Contact"}</div>
          <h1 style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {c.name} <StatusBadge status={c.status} />
          </h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button onClick={() => setDialog("edit")}>Edit</Button>
          <Button onClick={() => setDialog("delete")}>Delete</Button>
        </div>
      </div>
      <div className="record">
        <div className="stack">
          <Panel title="Details">
            <dl className="details">
              <dt>Organization</dt>
              <dd>
                <OrgName org={c.organization} />
              </dd>
              <dt>Job title</dt>
              <dd>{c.job_title || "—"}</dd>
              <dt>Email</dt>
              <dd>{c.email ? <a className="link" href={`mailto:${c.email}`}>{c.email}</a> : "—"}</dd>
              <dt>Phone</dt>
              <dd className="num">{c.phone || "—"}</dd>
            </dl>
          </Panel>
          <Panel title="Deals" aside={<Button variant="ghost" onClick={() => setDialog("deal")}>+ Add deal</Button>}>
            {c.deals.length ? (
              <ul className="mini-list">
                {c.deals.map((d) => (
                  <li key={d.id}>
                    <div>
                      <Link className="link" to={`/deals/${d.id}`}>
                        {d.name}
                      </Link>
                      <div className="muted" style={{ fontSize: 13 }}>
                        <OrgName org={d.organization} link={false} />
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      {d.is_late && <LateBadge />}
                      <StageBadge stage={d.stage} />
                      <span className="num">{money(d.value_cents)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="Not the main contact on any deal." />
            )}
          </Panel>
        </div>
        <Panel title="Timeline">
          <ActivityForm target={{ contact_id: c.id }} />
          <Timeline items={c.timeline} showDeal />
        </Panel>
      </div>
      {dialog === "edit" && <ContactForm existing={c} onClose={() => setDialog(null)} />}
      {dialog === "delete" && (
        <DeleteDialog kind="contact" id={c.id} onClose={() => setDialog(null)} onDeleted={() => navigate("/contacts")} />
      )}
      {dialog === "deal" && (
        <DealForm
          defaultContactId={c.id}
          defaultOrganizationId={c.organization.deleted ? undefined : c.organization.id}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
