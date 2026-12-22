import { useQuery } from "@tanstack/react-query";
import { createColumnHelper } from "@tanstack/react-table";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LateBadge, StageBadge } from "../components/Badge";
import { Button } from "../components/Button";
import { DataTable, useTableState } from "../components/DataTable";
import { DeleteDialog } from "../components/DeleteDialog";
import { OrgName } from "../components/OrgName";
import { EmptyState } from "../components/States";
import { DealForm } from "../forms/DealForm";
import { api, query } from "../lib/api";
import { money, shortDate } from "../lib/format";
import { useToday } from "../lib/queries";
import type { Deal, ListPage } from "../lib/types";

const col = createColumnHelper<Deal>();

export function Deals() {
  const navigate = useNavigate();
  const today = useToday();
  const { state, update } = useTableState("close_date");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Deal | null>(null);
  const [deleting, setDeleting] = useState<Deal | null>(null);

  const list = useQuery({
    queryKey: ["deals", state],
    queryFn: () =>
      api.get<ListPage<Deal>>(
        `/deals${query({ q: state.q, sort: state.sort, order: state.order, page: state.page, page_size: state.pageSize })}`,
      ),
    placeholderData: (previous) => previous,
  });

  const columns = [
    col.accessor("name", { header: "Name", cell: (c) => <strong>{c.getValue()}</strong> }),
    col.accessor((d) => d.organization.name, {
      id: "organization",
      header: "Organization",
      cell: (c) => <OrgName org={c.row.original.organization} />,
    }),
    col.accessor((d) => d.contact.name, {
      id: "contact",
      header: "Main contact",
      cell: (c) => (
        <Link className="link" to={`/contacts/${c.row.original.contact.id}`} onClick={(e) => e.stopPropagation()}>
          {c.getValue()}
        </Link>
      ),
    }),
    col.accessor("stage", { header: "Stage", cell: (c) => <StageBadge stage={c.getValue()} /> }),
    col.accessor("value_cents", { id: "value", header: "Value", meta: { align: "right" }, cell: (c) => <span className="num">{money(c.getValue())}</span> }),
    col.accessor("probability", { header: "Probability", meta: { align: "right" }, cell: (c) => <span className="num">{c.getValue()}%</span> }),
    col.accessor("close_date", {
      header: "Close date",
      cell: (c) => (
        <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
          <span className={`num${c.row.original.is_late ? " late-text" : ""}`}>{shortDate(c.getValue(), today)}</span>
          {c.row.original.is_late && <LateBadge />}
        </span>
      ),
    }),
    col.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableSorting: false,
      cell: (c) => (
        <div className="row-actions" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" aria-label={`Edit ${c.row.original.name}`} onClick={() => setEditing(c.row.original)}>
            Edit
          </Button>
          <Button variant="ghost" aria-label={`Delete ${c.row.original.name}`} onClick={() => setDeleting(c.row.original)}>
            Delete
          </Button>
        </div>
      ),
    }),
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Deals</div>
          <h1>Your potential sales</h1>
        </div>
        <Button variant="primary" onClick={() => setAdding(true)}>
          + Add deal
        </Button>
      </div>
      <section className="panel">
        <DataTable
          label="Deals"
          columns={columns}
          rows={list.data?.items}
          total={list.data?.total ?? 0}
          state={state}
          onChange={(change) => update(change)}
          loading={list.isLoading}
          error={list.error}
          retry={() => list.refetch()}
          searchPlaceholder="Search by deal, organization or contact"
          rowId={(r) => r.id}
          onRowClick={(r) => navigate(`/deals/${r.id}`)}
          empty={
            <EmptyState title={state.q ? "No deals match your search." : "No deals yet."}>
              {!state.q && <Button onClick={() => setAdding(true)}>Add one to get started</Button>}
            </EmptyState>
          }
        />
      </section>
      {adding && <DealForm onClose={() => setAdding(false)} />}
      {editing && <DealForm existing={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteDialog kind="deal" id={deleting.id} onClose={() => setDeleting(null)} />}
    </>
  );
}
