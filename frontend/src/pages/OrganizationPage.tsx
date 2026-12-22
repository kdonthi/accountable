import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LateBadge, StageBadge, StatusBadge } from "../components/Badge";
import { Button } from "../components/Button";
import { DeleteDialog } from "../components/DeleteDialog";
import { Panel } from "../components/Panel";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { ContactForm } from "../forms/ContactForm";
import { DealForm } from "../forms/DealForm";
import { OrganizationForm } from "../forms/OrganizationForm";
import { api } from "../lib/api";
import { money } from "../lib/format";
import type { Organization } from "../lib/types";

/** An organization's page: its details, contacts and deals (ORG-2). */
export function OrganizationPage() {
  const id = Number(useParams().id);
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<"edit" | "delete" | "contact" | "deal" | null>(null);
  const org = useQuery({ queryKey: ["organization", id], queryFn: () => api.get<Organization>(`/organizations/${id}`) });

  if (org.isLoading) return <Loading />;
  if (org.error || !org.data) return <ErrorState error={org.error} retry={() => org.refetch()} />;
  const o = org.data;

  return (
    <>
      <Link className="back-link" to="/organizations">
        ← Organizations
      </Link>
      <div className="page-head">
        <div>
          <div className="eyebrow">{o.industry || "Organization"}</div>
          <h1>
            {o.deleted ? (
              <span className="ghost-name">
                <s>{o.name}</s>
                <span className="deleted-tag">(deleted)</span>
              </span>
            ) : (
              o.name
            )}
          </h1>
        </div>
        {!o.deleted && (
          <div style={{ display: "flex", gap: 8 }}>
            <Button onClick={() => setDialog("edit")}>Edit</Button>
            <Button onClick={() => setDialog("delete")}>Delete</Button>
          </div>
        )}
      </div>
      <div className="record">
        <div className="stack">
          <Panel title="Details">
            <dl className="details">
              <dt>Website</dt>
              <dd>
                {o.website ? (
                  <a className="link" href={o.website} target="_blank" rel="noreferrer">
                    {o.website.replace(/^https?:\/\//, "")}
                  </a>
                ) : (
                  "—"
                )}
              </dd>
              <dt>Industry</dt>
              <dd>{o.industry || "—"}</dd>
              <dt>Notes</dt>
              <dd style={{ whiteSpace: "pre-wrap" }}>{o.notes || "—"}</dd>
            </dl>
          </Panel>
          <Panel
            title="Contacts"
            aside={!o.deleted && <Button variant="ghost" onClick={() => setDialog("contact")}>+ Add contact</Button>}
          >
            {o.contacts.length ? (
              <ul className="mini-list">
                {o.contacts.map((c) => (
                  <li key={c.id}>
                    <div>
                      <Link className="link" to={`/contacts/${c.id}`}>
                        {c.name}
                      </Link>
                      <div className="muted" style={{ fontSize: 13 }}>
                        {c.job_title}
                      </div>
                    </div>
                    <StatusBadge status={c.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title="No contacts yet." />
            )}
          </Panel>
        </div>
        <Panel title="Deals" aside={!o.deleted && <Button variant="ghost" onClick={() => setDialog("deal")}>+ Add deal</Button>}>
          {o.deals.length ? (
            <ul className="mini-list">
              {o.deals.map((d) => (
                <li key={d.id}>
                  <div>
                    <Link className="link" to={`/deals/${d.id}`}>
                      {d.name}
                    </Link>
                    <div className="muted" style={{ fontSize: 13 }}>
                      {d.contact.name}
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
            <EmptyState title="No deals yet." />
          )}
        </Panel>
      </div>
      {dialog === "edit" && <OrganizationForm existing={o} onClose={() => setDialog(null)} />}
      {dialog === "delete" && (
        <DeleteDialog kind="organization" id={o.id} onClose={() => setDialog(null)} onDeleted={() => navigate("/organizations")} />
      )}
      {dialog === "contact" && <ContactForm defaultOrganizationId={o.id} onClose={() => setDialog(null)} />}
      {dialog === "deal" && <DealForm defaultOrganizationId={o.id} onClose={() => setDialog(null)} />}
    </>
  );
}
