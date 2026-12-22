import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { StageBadge, StatusBadge } from "../components/Badge";
import { OrgName } from "../components/OrgName";
import { Panel } from "../components/Panel";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { api, query } from "../lib/api";
import { money } from "../lib/format";
import type { Contact, Deal, ListPage, OrganizationRow } from "../lib/types";

/** Results from the top bar's search box, across organizations, contacts and deals. */
export function Search() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const results = useQuery({
    queryKey: ["search", q],
    queryFn: async () => {
      const qs = query({ q, page_size: 10 });
      const [orgs, contacts, deals] = await Promise.all([
        api.get<ListPage<OrganizationRow>>(`/organizations${qs}`),
        api.get<ListPage<Contact>>(`/contacts${qs}`),
        api.get<ListPage<Deal>>(`/deals${qs}`),
      ]);
      return { orgs, contacts, deals };
    },
    enabled: q.length > 0,
  });

  const header = (
    <div className="page-head">
      <div>
        <div className="eyebrow">Search</div>
        <h1>Results for “{q}”</h1>
      </div>
    </div>
  );
  if (results.isLoading) return <>{header}<Loading /></>;
  if (results.error || !results.data) return <>{header}<ErrorState error={results.error} /></>;
  const { orgs, contacts, deals } = results.data;
  if (!orgs.total && !contacts.total && !deals.total) return <>{header}<EmptyState title="Nothing matches that search." /></>;

  const more = (total: number, shown: number, to: string) =>
    total > shown && (
      <Link className="link" to={`${to}?q=${encodeURIComponent(q)}`}>
        See all {total}
      </Link>
    );

  return (
    <>
      {header}
      <div className="half-grid">
        <Panel title={`Organizations (${orgs.total})`} aside={more(orgs.total, orgs.items.length, "/organizations")}>
          <ul className="mini-list">
            {orgs.items.map((o) => (
              <li key={o.id}>
                <Link className="link" to={`/organizations/${o.id}`}>{o.name}</Link>
                <span className="muted">{o.industry}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={`Contacts (${contacts.total})`} aside={more(contacts.total, contacts.items.length, "/contacts")}>
          <ul className="mini-list">
            {contacts.items.map((c) => (
              <li key={c.id}>
                <span>
                  <Link className="link" to={`/contacts/${c.id}`}>{c.name}</Link>{" "}
                  <span className="muted">· <OrgName org={c.organization} link={false} /></span>
                </span>
                <StatusBadge status={c.status} />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={`Deals (${deals.total})`} aside={more(deals.total, deals.items.length, "/deals")}>
          <ul className="mini-list">
            {deals.items.map((d) => (
              <li key={d.id}>
                <Link className="link" to={`/deals/${d.id}`}>{d.name}</Link>
                <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <StageBadge stage={d.stage} />
                  <span className="num">{money(d.value_cents)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
