import type { ReactNode } from "react";
import { ApiError, UNREACHABLE } from "../lib/api";
import { Button } from "./Button";

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div className="state" role="status" aria-live="polite">
      {label}…
    </div>
  );
}

export function ErrorState({ error, retry }: { error: unknown; retry?: () => void }) {
  const message =
    error instanceof ApiError ? (error.status === 404 ? "This record doesn't exist any more." : error.message) : UNREACHABLE;
  return (
    <div className="state error" role="alert">
      <p>{message}</p>
      {retry && (
        <Button small onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="state">
      <p className="serif">{title}</p>
      {children}
    </div>
  );
}
