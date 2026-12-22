import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "../components/Button";
import { Dialog } from "../components/Dialog";
import { FormField } from "../components/FormField";
import { useToast } from "../components/Toasts";
import { api, ApiError } from "../lib/api";
import { useOrganizationChoices, useRefreshAll } from "../lib/queries";
import type { Contact, ContactDetail, Status } from "../lib/types";

interface Props {
  existing?: Contact;
  defaultOrganizationId?: number;
  onClose: () => void;
  onSaved?: (contact: ContactDetail) => void;
}

interface LeftBehind {
  deals: { id: number; name: string }[];
  oldName: string;
  newName: string;
}

/** The single question asked when a contact changes organization (CON-3). */
export function moveQuestion(contactName: string, q: LeftBehind) {
  const names = q.deals.map((d) => d.name);
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  const count = q.deals.length;
  return {
    text: `${contactName} is the main contact on ${count === 1 ? "1 open deal" : `${count} open deals`} with ${q.oldName}: ${list}. Move ${count === 1 ? "it" : "them"} to ${q.newName} too?`,
    move: count === 1 ? "Move the deal" : count === 2 ? "Move both deals" : `Move all ${count} deals`,
    keep: `Keep ${count === 1 ? "it" : "them"} with ${q.oldName}`,
  };
}

export function ContactForm({ existing, defaultOrganizationId, onClose, onSaved }: Props) {
  const toast = useToast();
  const refresh = useRefreshAll();
  const orgs = useOrganizationChoices();
  const [values, setValues] = useState({
    first_name: existing?.first_name ?? "",
    last_name: existing?.last_name ?? "",
    email: existing?.email ?? "",
    phone: existing?.phone ?? "",
    job_title: existing?.job_title ?? "",
    organization_id: existing?.organization.id ?? defaultOrganizationId ?? 0,
    status: (existing?.status ?? "lead") as Status,
  });
  const [question, setQuestion] = useState<LeftBehind | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const set = (key: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: key === "organization_id" ? Number(e.target.value) : e.target.value }));

  const save = useMutation({
    mutationFn: (moveOpenDeals?: boolean) => {
      const body = { ...values, organization_id: values.organization_id || undefined };
      return existing
        ? api.patch<ContactDetail>(`/contacts/${existing.id}`, {
            ...body,
            ...(moveOpenDeals === undefined ? {} : { move_open_deals: moveOpenDeals }),
          })
        : api.post<ContactDetail>("/contacts", body);
    },
    onSuccess: (contact) => {
      toast(existing ? "Contact saved." : "Contact added.");
      setQuestion(null);
      refresh();
      onClose();
      onSaved?.(contact);
    },
  });

  const submit = async () => {
    setLookupError(null);
    const changedOrg = existing && values.organization_id && values.organization_id !== existing.organization.id;
    if (changedOrg) {
      let deals: { id: number; name: string }[];
      try {
        deals = await api.get(`/contacts/${existing.id}/open-deals-with/${existing.organization.id}`);
      } catch {
        setLookupError("Couldn't check this contact's open deals, so nothing was saved. Try again.");
        return;
      }
      if (deals.length) {
        const newName = orgs.data?.find((o) => o.id === values.organization_id)?.name ?? "the new organization";
        setQuestion({ deals, oldName: existing.organization.name, newName });
        return;
      }
    }
    save.mutate(undefined);
  };

  const errors = save.error instanceof ApiError ? save.error.fieldErrors : {};
  // A message the form has no field for (or none at all) still has to be shown.
  const FIELDS = ["first_name", "last_name", "email", "phone", "job_title", "organization_id", "status"];
  const unplaced = Object.entries(errors).filter(([field]) => !FIELDS.includes(field)).map(([, m]) => m);
  const formLevelError =
    lookupError ??
    (unplaced.length ? unplaced.join(" ") : save.error && !Object.keys(errors).length ? (save.error as Error).message : null);
  const choices = orgs.data ?? [];
  const keepsGhost = existing?.organization.deleted && values.organization_id === existing.organization.id;
  const formId = "contact-form";
  const name = `${values.first_name} ${values.last_name}`.trim() || "This contact";

  return (
    <>
      <Dialog
        side
        title={existing ? `Edit ${existing.name}` : "Add contact"}
        onClose={onClose}
        footer={
          <>
            <Button onClick={onClose}>Cancel</Button>
            <Button variant="primary" type="submit" form={formId} disabled={save.isPending}>
              {existing ? "Save contact" : "Add contact"}
            </Button>
          </>
        }
      >
        <form
          id={formId}
          className="form-grid"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <FormField label="First name" error={errors.first_name}>
            <input className="input" value={values.first_name} onChange={set("first_name")} />
          </FormField>
          <FormField label="Last name" error={errors.last_name}>
            <input className="input" value={values.last_name} onChange={set("last_name")} />
          </FormField>
          <FormField label="Organization" error={errors.organization_id} wide>
            <select className="select" value={values.organization_id} onChange={set("organization_id")}>
              <option value={0}>Choose an organization</option>
              {keepsGhost && (
                <option value={existing!.organization.id}>{existing!.organization.name} (deleted)</option>
              )}
              {choices.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Job title" error={errors.job_title}>
            <input className="input" value={values.job_title} onChange={set("job_title")} />
          </FormField>
          <FormField label="Status" error={errors.status}>
            <select className="select" value={values.status} onChange={set("status")}>
              <option value="lead">Lead</option>
              <option value="qualified">Qualified</option>
              <option value="customer">Customer</option>
            </select>
          </FormField>
          <FormField label="Email" error={errors.email}>
            <input className="input" type="email" value={values.email} onChange={set("email")} />
          </FormField>
          <FormField label="Phone" error={errors.phone}>
            <input className="input" value={values.phone} onChange={set("phone")} />
          </FormField>
          {formLevelError && <p className="form-error wide">{formLevelError}</p>}
        </form>
      </Dialog>
      {question &&
        (() => {
          const words = moveQuestion(name, question);
          return (
            <Dialog
              title="Move their open deals?"
              onClose={() => setQuestion(null)}
              footer={
                <>
                  <Button onClick={() => setQuestion(null)}>Cancel</Button>
                  <Button onClick={() => save.mutate(false)} disabled={save.isPending}>
                    {words.keep}
                  </Button>
                  <Button variant="primary" onClick={() => save.mutate(true)} disabled={save.isPending}>
                    {words.move}
                  </Button>
                </>
              }
            >
              <p>{words.text}</p>
            </Dialog>
          );
        })()}
    </>
  );
}
