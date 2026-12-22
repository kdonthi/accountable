import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "../components/Button";
import { Dialog } from "../components/Dialog";
import { FormField } from "../components/FormField";
import { useToast } from "../components/Toasts";
import { api, ApiError } from "../lib/api";
import { useIndustries, useRefreshAll } from "../lib/queries";
import type { Organization } from "../lib/types";

interface Props {
  existing?: Pick<Organization, "id" | "name" | "website" | "industry" | "notes">;
  onClose: () => void;
  onSaved?: (org: Organization) => void;
}

export function OrganizationForm({ existing, onClose, onSaved }: Props) {
  const toast = useToast();
  const refresh = useRefreshAll();
  const industries = useIndustries();
  const [values, setValues] = useState({
    name: existing?.name ?? "",
    website: existing?.website ?? "",
    industry: existing?.industry ?? "",
    notes: existing?.notes ?? "",
  });
  const set = (key: keyof typeof values) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const save = useMutation({
    mutationFn: () =>
      existing
        ? api.patch<Organization>(`/organizations/${existing.id}`, values)
        : api.post<Organization>("/organizations", values),
    onSuccess: (org) => {
      toast(existing ? "Organization saved." : "Organization added.");
      refresh();
      onClose();
      onSaved?.(org);
    },
  });
  const errors = save.error instanceof ApiError ? save.error.fieldErrors : {};
  const formId = "organization-form";

  return (
    <Dialog
      side
      title={existing ? `Edit ${existing.name}` : "Add organization"}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form={formId} disabled={save.isPending}>
            {existing ? "Save organization" : "Add organization"}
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
          save.mutate();
        }}
      >
        <FormField label="Name" error={errors.name} wide>
          <input className="input" value={values.name} onChange={set("name")} />
        </FormField>
        <FormField label="Website" error={errors.website}>
          <input className="input" value={values.website} placeholder="example.com" onChange={set("website")} />
        </FormField>
        <FormField label="Industry" error={errors.industry}>
          <input className="input" list="industries" value={values.industry} onChange={set("industry")} />
        </FormField>
        <datalist id="industries">
          {industries.data?.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <FormField label="Notes" error={errors.notes} wide>
          <textarea className="textarea" value={values.notes} onChange={set("notes")} />
        </FormField>
        {save.error && !Object.keys(errors).length && (
          <p className="form-error wide">{(save.error as Error).message}</p>
        )}
      </form>
    </Dialog>
  );
}

/** Load an organization in full before editing it, so no field is lost on save. */
export function EditOrganization({ id, onClose }: { id: number; onClose: () => void }) {
  const org = useQuery({ queryKey: ["organization", id], queryFn: () => api.get<Organization>(`/organizations/${id}`) });
  if (!org.data) return null;
  return <OrganizationForm existing={org.data} onClose={onClose} />;
}
