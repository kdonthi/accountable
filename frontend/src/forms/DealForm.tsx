import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "../components/Button";
import { Dialog } from "../components/Dialog";
import { FormField } from "../components/FormField";
import { useToast } from "../components/Toasts";
import { api, ApiError } from "../lib/api";
import { parseMoney } from "../lib/format";
import { useContactChoices, useOrganizationChoices, useRefreshAll } from "../lib/queries";
import { STAGE_LABEL, STAGES, USUAL_PROBABILITY } from "../lib/stages";
import type { Deal, DealDetail, Stage } from "../lib/types";

interface Props {
  existing?: Deal;
  defaultStage?: Stage;
  defaultContactId?: number;
  defaultOrganizationId?: number;
  onClose: () => void;
  onSaved?: (deal: DealDetail) => void;
}

export function DealForm({ existing, defaultStage, defaultContactId, defaultOrganizationId, onClose, onSaved }: Props) {
  const toast = useToast();
  const refresh = useRefreshAll();
  const orgs = useOrganizationChoices();
  const people = useContactChoices();
  const [values, setValues] = useState({
    name: existing?.name ?? "",
    contact_id: existing?.contact.id ?? defaultContactId ?? 0,
    organization_id: existing?.organization.id ?? defaultOrganizationId ?? 0,
    stage: existing?.stage ?? defaultStage ?? ("new" as Stage),
    value: existing ? String(existing.value_cents / 100) : "",
    probability: existing?.probability_overridden ? String(existing.probability) : "",
    close_date: existing?.close_date ?? "",
  });
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const chooseContact = (contactId: number) => {
    const person = people.data?.find((p) => p.id === contactId);
    setValues((v) => ({
      ...v,
      contact_id: contactId,
      // Choosing a main contact fills in their organization, which can then be changed (DEAL-4).
      organization_id: person && !person.organization.deleted ? person.organization.id : v.organization_id,
    }));
  };

  const save = useMutation({
    mutationFn: () => {
      const valueCents = parseMoney(values.value);
      const body: Record<string, unknown> = {
        name: values.name,
        contact_id: values.contact_id || undefined,
        organization_id: values.organization_id || undefined,
        stage: values.stage,
        value_cents: valueCents ?? undefined,
        close_date: values.close_date || undefined,
      };
      const typed = values.probability.trim();
      if (typed !== "") body.probability = Number(typed);
      return existing
        ? api.patch<DealDetail>(`/deals/${existing.id}`, body)
        : api.post<DealDetail>("/deals", body);
    },
    onSuccess: (deal) => {
      toast(existing ? "Deal saved." : "Deal added.");
      refresh();
      onClose();
      onSaved?.(deal);
    },
  });

  const submit = () => {
    const problems: Record<string, string> = {};
    if (values.value.trim() && parseMoney(values.value) === null) problems.value_cents = "Value must be a number.";
    const p = values.probability.trim();
    if (p && !(/^\d+$/.test(p) && Number(p) <= 100)) problems.probability = "Probability must be 0 to 100.";
    setLocalErrors(problems);
    if (!Object.keys(problems).length) save.mutate();
  };

  const errors = { ...(save.error instanceof ApiError ? save.error.fieldErrors : {}), ...localErrors };
  const formId = "deal-form";
  const keepsGhost = existing?.organization.deleted && values.organization_id === existing.organization.id;

  return (
    <Dialog
      side
      title={existing ? `Edit ${existing.name}` : "Add deal"}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form={formId} disabled={save.isPending}>
            {existing ? "Save deal" : "Add deal"}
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
          submit();
        }}
      >
        <FormField label="Name" error={errors.name} wide>
          <input className="input" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
        </FormField>
        <FormField label="Main contact" error={errors.contact_id}>
          <select className="select" value={values.contact_id} onChange={(e) => chooseContact(Number(e.target.value))}>
            <option value={0}>Choose a contact</option>
            {people.data?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.organization.name})
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Organization" error={errors.organization_id} hint="Filled in from the contact">
          <select
            className="select"
            value={values.organization_id}
            onChange={(e) => setValues({ ...values, organization_id: Number(e.target.value) })}
          >
            <option value={0}>Choose an organization</option>
            {keepsGhost && <option value={existing!.organization.id}>{existing!.organization.name} (deleted)</option>}
            {orgs.data?.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Stage" error={errors.stage}>
          <select
            className="select"
            value={values.stage}
            onChange={(e) => setValues({ ...values, stage: e.target.value as Stage })}
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABEL[s]}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Value (US$)" error={errors.value_cents}>
          <input
            className="input num"
            inputMode="decimal"
            value={values.value}
            placeholder="12,500"
            onChange={(e) => setValues({ ...values, value: e.target.value })}
          />
        </FormField>
        <FormField
          label="Probability (%)"
          error={errors.probability}
          hint={`Leave empty for the stage's usual ${USUAL_PROBABILITY[values.stage]}%`}
        >
          <input
            className="input num"
            inputMode="numeric"
            value={values.probability}
            placeholder={String(USUAL_PROBABILITY[values.stage])}
            onChange={(e) => setValues({ ...values, probability: e.target.value })}
          />
        </FormField>
        <FormField label="Close date" error={errors.close_date}>
          <input
            className="input"
            type="date"
            value={values.close_date}
            onChange={(e) => setValues({ ...values, close_date: e.target.value })}
          />
        </FormField>
        {save.error && !Object.keys(errors).length && (
          <p className="form-error wide">{(save.error as Error).message}</p>
        )}
      </form>
    </Dialog>
  );
}
