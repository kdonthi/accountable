import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { api, ApiError } from "../lib/api";
import { money, plural } from "../lib/format";
import { useRefreshAfterDelete } from "../lib/queries";
import type { DeletePreview } from "../lib/types";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { ErrorState, Loading } from "./States";
import { useToast } from "./Toasts";

type Kind = DeletePreview["kind"];

const PATHS: Record<Kind, string> = {
  organization: "organizations",
  contact: "contacts",
  deal: "deals",
  activity: "activities",
};

const ACTIVITY_NAMES: Record<string, string> = { note: "note", call: "call", email: "email" };

/** What the dialog says, worked out from the preview (DEL-1, DEL-3, DEL-7). */
export function deleteWording(preview: DeletePreview): { title: string; lines: string[]; blocked: boolean } {
  switch (preview.kind) {
    case "organization": {
      const lines = [
        `It will be hidden from Organizations. Its ${plural(preview.contacts ?? 0, "contact")} and ${plural(
          preview.deals ?? 0,
          "deal",
        )} stay, and will show it as deleted.`,
      ];
      if (preview.open_deals) {
        lines.push(
          `${preview.name} has ${plural(preview.open_deals, "open deal")} worth ${money(
            preview.open_value_cents ?? 0,
          )}. ${preview.open_deals === 1 ? "It'll" : "They'll"} stay in your pipeline.`,
        );
      }
      return { title: `Delete ${preview.name}?`, lines, blocked: false };
    }
    case "contact": {
      const blocking = preview.blocking_deals ?? [];
      if (blocking.length) {
        return {
          title: `${preview.name} can't be deleted`,
          lines: [`${preview.name} is the main contact on ${plural(blocking.length, "deal")}. Change their main contact first:`],
          blocked: true,
        };
      }
      return {
        title: `Delete ${preview.name}?`,
        lines: [
          preview.activities
            ? `Their ${plural(preview.activities, "activity", "activities")} and follow-ups will be deleted too.`
            : "They have no activities.",
        ],
        blocked: false,
      };
    }
    case "deal":
      return {
        title: `Delete ${preview.name}?`,
        lines: [
          preview.activities
            ? `Its ${plural(preview.activities, "activity", "activities")} and follow-ups will be deleted too.`
            : "It has no activities.",
        ],
        blocked: false,
      };
    case "activity":
      return { title: `Delete this ${ACTIVITY_NAMES[preview.name] ?? "activity"}?`, lines: [], blocked: false };
  }
}

interface Props {
  kind: Kind;
  id: number;
  onClose: () => void;
  onDeleted?: () => void;
}

export function DeleteDialog({ kind, id, onClose, onDeleted }: Props) {
  const toast = useToast();
  const refreshAfterDelete = useRefreshAfterDelete();
  const preview = useQuery({
    queryKey: ["delete-preview", kind, id],
    queryFn: () => api.get<DeletePreview>(`/delete-preview/${kind}/${id}`),
    gcTime: 0,
  });
  const remove = useMutation({
    mutationFn: (openDeals?: "lost" | "keep") =>
      api.delete(`/${PATHS[kind]}/${id}${openDeals ? `?open_deals=${openDeals}` : ""}`),
    onSuccess: () => {
      toast(kind === "organization" ? "Organization deleted." : `${kind[0].toUpperCase()}${kind.slice(1)} deleted.`);
      onClose();
      onDeleted?.();
      refreshAfterDelete(kind, id);
    },
  });

  if (preview.isLoading || !preview.data) {
    return (
      <Dialog title="Delete" onClose={onClose}>
        {preview.error ? <ErrorState error={preview.error} /> : <Loading />}
      </Dialog>
    );
  }
  const wording = deleteWording(preview.data);
  const openDeals = preview.data.kind === "organization" ? preview.data.open_deals ?? 0 : 0;
  const failure = remove.error instanceof ApiError ? remove.error.message : remove.error ? "Couldn't delete it. Try again." : null;

  return (
    <Dialog
      title={wording.title}
      onClose={onClose}
      footer={
        wording.blocked ? (
          <Button onClick={onClose}>Close</Button>
        ) : openDeals > 0 ? (
          <>
            <Button onClick={onClose}>Cancel</Button>
            <Button onClick={() => remove.mutate("keep")} disabled={remove.isPending}>
              {openDeals === 1 ? "Keep it open" : "Keep them open"}
            </Button>
            <Button variant="danger" onClick={() => remove.mutate("lost")} disabled={remove.isPending}>
              {openDeals === 1 ? "Mark it as Lost" : "Mark them as Lost"}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={onClose}>Cancel</Button>
            <Button variant="danger" onClick={() => remove.mutate(undefined)} disabled={remove.isPending}>
              Delete
            </Button>
          </>
        )
      }
    >
      {wording.lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
      {wording.blocked && (
        <ul className="mini-list">
          {preview.data.blocking_deals?.map((deal) => (
            <li key={deal.id}>
              <Link className="link" to={`/deals/${deal.id}`} onClick={onClose}>
                {deal.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {failure && <p className="form-error">{failure}</p>}
    </Dialog>
  );
}
