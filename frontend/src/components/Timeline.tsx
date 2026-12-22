import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { followUpLabel, relativeTime, shortDate } from "../lib/format";
import { useRefreshAll, useToday } from "../lib/queries";
import type { Activity, ActivityType } from "../lib/types";
import { Button } from "./Button";
import { DeleteDialog } from "./DeleteDialog";
import { Dialog } from "./Dialog";
import { FormField } from "./FormField";
import { EmptyState } from "./States";
import { useToast } from "./Toasts";

export const ACTIVITY_ICON: Record<ActivityType, string> = {
  stage_change: "→",
  call: "☎",
  email: "✉",
  note: "✎",
};

const TYPE_LABEL: Record<ActivityType, string> = { note: "Note", call: "Call", email: "Email", stage_change: "Stage" };

function localInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface FormProps {
  target: { contact_id?: number; deal_id?: number };
  existing?: Activity;
  onDone?: () => void;
  compact?: boolean;
}

/** Log, or edit, a note, call or email, with an optional follow-up date (ACT-1, ACT-4). */
export function ActivityForm({ target, existing, onDone, compact }: FormProps) {
  const refresh = useRefreshAll();
  const toast = useToast();
  const [type, setType] = useState<Exclude<ActivityType, "stage_change">>(
    existing && existing.type !== "stage_change" ? existing.type : "call",
  );
  const [description, setDescription] = useState(existing?.description ?? "");
  const [when, setWhen] = useState(existing ? localInput(existing.occurred_at) : "");
  const [followUp, setFollowUp] = useState(existing?.follow_up_date ?? "");

  const save = useMutation({
    mutationFn: () => {
      const body = {
        type,
        description,
        follow_up_date: followUp || null,
        ...(when ? { occurred_at: new Date(when).toISOString() } : {}),
      };
      return existing
        ? api.patch<Activity>(`/activities/${existing.id}`, body)
        : api.post<Activity>("/activities", { ...body, ...target });
    },
    onSuccess: () => {
      toast(existing ? "Activity saved." : "Activity logged.");
      setDescription("");
      setWhen("");
      setFollowUp("");
      refresh();
      onDone?.();
    },
  });
  const errors = save.error instanceof ApiError ? save.error.fieldErrors : {};

  return (
    <form
      className="activity-form"
      noValidate
      aria-label={existing ? "Edit activity" : "Log activity"}
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      {!compact && <strong>{existing ? "Edit activity" : "Log activity"}</strong>}
      <div className="row">
        <FormField label="Type" error={errors.type}>
          <select className="select" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            <option value="call">Call</option>
            <option value="email">Email</option>
            <option value="note">Note</option>
          </select>
        </FormField>
        <FormField label={existing ? "When" : "When (empty for now)"} error={errors.occurred_at}>
          <input className="input" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
        </FormField>
        <FormField label="Follow-up date" error={errors.follow_up_date}>
          <input className="input" type="date" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
        </FormField>
      </div>
      <FormField label="What happened" error={errors.description}>
        <textarea
          className="textarea"
          value={description}
          placeholder="What was said or agreed"
          onChange={(e) => setDescription(e.target.value)}
        />
      </FormField>
      {save.error && !Object.keys(errors).length && <p className="form-error">{(save.error as Error).message}</p>}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
        {onDone && existing && (
          <Button onClick={onDone} disabled={save.isPending}>
            Cancel
          </Button>
        )}
        <Button variant="primary" type="submit" disabled={save.isPending}>
          {existing ? "Save activity" : "Log activity"}
        </Button>
      </div>
    </form>
  );
}

interface TimelineProps {
  items: Activity[];
  showDeal?: boolean;
}

/** Everything that happened with a record, newest first (ACT-2), with follow-ups to mark done (ACT-7). */
export function Timeline({ items, showDeal }: TimelineProps) {
  const today = useToday();
  const refresh = useRefreshAll();
  const toast = useToast();
  const [editing, setEditing] = useState<Activity | null>(null);
  const [deleting, setDeleting] = useState<Activity | null>(null);
  const markDone = useMutation({
    mutationFn: (activity: Activity) => api.patch(`/activities/${activity.id}`, { follow_up_done: true }),
    onSuccess: () => {
      toast("Follow-up marked done.");
      refresh();
    },
    onError: (error) => toast((error as Error).message, true),
  });

  if (!items.length) return <EmptyState title="Nothing logged yet.">Log a call, email or note above.</EmptyState>;

  return (
    <>
      <ul className="timeline" aria-label="Timeline">
        {items.map((item) => (
          <li key={item.id} data-testid="timeline-entry">
            <span className={`tl-icon ${item.type}`} aria-hidden="true">
              {ACTIVITY_ICON[item.type]}
            </span>
            <div className="tl-body">
              <div>{item.description}</div>
              <div className="tl-meta">
                {TYPE_LABEL[item.type]} · {relativeTime(item.occurred_at)}
                {showDeal && item.deal_id && item.deal_name && (
                  <>
                    {" · "}
                    <Link className="link" to={`/deals/${item.deal_id}`}>
                      {item.deal_name}
                    </Link>
                  </>
                )}
              </div>
              {item.follow_up_date && (
                <div className="tl-follow">
                  {item.follow_up_done ? (
                    <span className="muted">Follow-up {shortDate(item.follow_up_date, today)} · Done</span>
                  ) : (
                    <>
                      <span
                        className={today && item.follow_up_date < today ? "late-text" : "muted"}
                      >
                        Follow-up: {today ? followUpLabel(item.follow_up_date, today) : shortDate(item.follow_up_date)}
                      </span>
                      <Button variant="ghost" onClick={() => markDone.mutate(item)} disabled={markDone.isPending}>
                        Mark done
                      </Button>
                    </>
                  )}
                </div>
              )}
            </div>
            {item.editable && (
              <div className="row-actions">
                <Button variant="ghost" onClick={() => setEditing(item)} aria-label={`Edit ${item.description}`}>
                  Edit
                </Button>
                <Button variant="ghost" onClick={() => setDeleting(item)} aria-label={`Delete ${item.description}`}>
                  Delete
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {editing && (
        <Dialog title="Edit activity" onClose={() => setEditing(null)}>
          <ActivityForm target={{}} existing={editing} onDone={() => setEditing(null)} compact />
        </Dialog>
      )}
      {deleting && <DeleteDialog kind="activity" id={deleting.id} onClose={() => setDeleting(null)} />}
    </>
  );
}
