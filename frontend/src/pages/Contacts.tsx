import { useQuery } from "@tanstack/react-query";
import { createColumnHelper } from "@tanstack/react-table";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { StatusBadge } from "../components/Badge";
import { Button } from "../components/Button";
import { DataTable, useTableState } from "../components/DataTable";
import { DeleteDialog } from "../components/DeleteDialog";
import { OrgName } from "../components/OrgName";
import { EmptyState } from "../components/States";
import { ContactForm } from "../forms/ContactForm";
import { api, query } from "../lib/api";
import type { Contact, ListPage, Status } from "../lib/types";

const col = createColumnHelper<Contact>();
const FILTERS: { value: Status | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "lead", label: "Leads" },
  { value: "qualified", label: "Qualified" },
  { value: "customer", label: "Customers" },
];

export function Contacts() {
  const navigate = useNavigate();
  const { state, update, params } = useTableState("name");
  const status = (params.get("status") ?? "") as Status | "";
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState<Contact | null>(null);

  const list = useQuery({
    queryKey: ["contacts", state, status],
    queryFn: () =>
      api.get<ListPage<Contact>>(
        `/contacts${query({ q: state.q, status, sort: state.sort, order: state.order, page: state.page, page_size: state.pageSize })}`,
      ),
    placeholderData: (previous) => previous,
  });

  const columns = [
    col.accessor("name", { header: "Name", cell: (c) => <strong>{c.getValue()}</strong> }),
    col.accessor((c) => c.organization.name, {
      id: "organization",
      header: "Organization",
      cell: (c) => <OrgName org={c.row.original.organization} />,
    }),
    col.accessor("job_title", { header: "Job title" }),
    col.accessor("email", { header: "Email" }),
    col.accessor("phone", { header: "Phone", cell: (c) => <span className="num">{c.getValue()}</span> }),
    col.accessor("status", { header: "Status", cell: (c) => <StatusBadge status={c.getValue()} /> }),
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
          <div className="eyebrow">Contacts</div>
          <h1>The people you deal with</h1>
        </div>
        <Button variant="primary" onClick={() => setAdding(true)}>
          + Add contact
        </Button>
      </div>
      <section className="panel">
        <DataTable
          label="Contacts"
          columns={columns}
          rows={list.data?.items}
          total={list.data?.total ?? 0}
          state={state}
          onChange={(change) => update(change)}
          loading={list.isLoading}
          error={list.error}
          retry={() => list.refetch()}
          searchPlaceholder="Search by name, email, job title or organization"
          rowId={(r) => r.id}
          onRowClick={(r) => navigate(`/contacts/${r.id}`)}
          toolbar={
            <div className="seg" role="group" aria-label="Filter by status">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={status === f.value}
                  onClick={() => update({ page: 1 }, { status: f.value })}
                >
                  {f.label}
                </button>
              ))}
            </div>
          }
          empty={
            <EmptyState title={state.q || status ? "No contacts match." : "No contacts yet."}>
              {!state.q && !status && <Button onClick={() => setAdding(true)}>Add one to get started</Button>}
            </EmptyState>
          }
        />
      </section>
      {adding && <ContactForm onClose={() => setAdding(false)} />}
      {editing && <ContactForm existing={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteDialog kind="contact" id={deleting.id} onClose={() => setDeleting(null)} />}
    </>
  );
}
