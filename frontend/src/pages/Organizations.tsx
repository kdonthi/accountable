import { useQuery } from "@tanstack/react-query";
import { createColumnHelper } from "@tanstack/react-table";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { DataTable, useTableState } from "../components/DataTable";
import { DeleteDialog } from "../components/DeleteDialog";
import { EmptyState } from "../components/States";
import { EditOrganization, OrganizationForm } from "../forms/OrganizationForm";
import { api, query } from "../lib/api";
import { money } from "../lib/format";
import type { ListPage, OrganizationRow } from "../lib/types";

const col = createColumnHelper<OrganizationRow>();

export function Organizations() {
  const navigate = useNavigate();
  const { state, update } = useTableState("name");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<OrganizationRow | null>(null);
  const [deleting, setDeleting] = useState<OrganizationRow | null>(null);

  const list = useQuery({
    queryKey: ["organizations", state],
    queryFn: () =>
      api.get<ListPage<OrganizationRow>>(
        `/organizations${query({ q: state.q, sort: state.sort, order: state.order, page: state.page, page_size: state.pageSize })}`,
      ),
    placeholderData: (previous) => previous,
  });

  const columns = [
    col.accessor("name", { header: "Name", cell: (c) => <strong>{c.getValue()}</strong> }),
    col.accessor("industry", { header: "Industry" }),
    col.accessor("website", {
      header: "Website",
      cell: (c) =>
        c.getValue() ? (
          <a className="link" href={c.getValue()} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
            {c.getValue().replace(/^https?:\/\//, "")}
          </a>
        ) : null,
    }),
    col.accessor("contact_count", { id: "contacts", header: "Contacts", meta: { align: "right" }, cell: (c) => <span className="num">{c.getValue()}</span> }),
    col.accessor("open_deal_count", { id: "open_deals", header: "Open deals", meta: { align: "right" }, cell: (c) => <span className="num">{c.getValue()}</span> }),
    col.accessor("open_value_cents", { id: "open_value", header: "Open value", meta: { align: "right" }, cell: (c) => <span className="num">{money(c.getValue())}</span> }),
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
          <div className="eyebrow">Organizations</div>
          <h1>The companies you do business with</h1>
        </div>
        <Button variant="primary" onClick={() => setAdding(true)}>
          + Add organization
        </Button>
      </div>
      <section className="panel">
        <DataTable
          label="Organizations"
          columns={columns}
          rows={list.data?.items}
          total={list.data?.total ?? 0}
          state={state}
          onChange={(change) => update(change)}
          loading={list.isLoading}
          error={list.error}
          retry={() => list.refetch()}
          searchPlaceholder="Search by name, industry or website"
          rowId={(r) => r.id}
          onRowClick={(r) => navigate(`/organizations/${r.id}`)}
          empty={
            <EmptyState title={state.q ? "No organizations match your search." : "No organizations yet."}>
              {!state.q && <Button onClick={() => setAdding(true)}>Add one to get started</Button>}
            </EmptyState>
          }
        />
      </section>
      {adding && <OrganizationForm onClose={() => setAdding(false)} />}
      {editing && <EditOrganization id={editing.id} onClose={() => setEditing(null)} />}
      {deleting && <DeleteDialog kind="organization" id={deleting.id} onClose={() => setDeleting(null)} />}
    </>
  );
}
