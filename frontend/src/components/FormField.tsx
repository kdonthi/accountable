import { cloneElement, useId, type ReactElement } from "react";

interface Props {
  label: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string; className?: string }>;
}

/** A labelled field with its error message underneath (DATA-5). */
export function FormField({ label, error, hint, wide, children }: Props) {
  const id = useId();
  const messageId = `${id}-message`;
  const control = cloneElement(children, {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? messageId : undefined,
    className: `${children.props.className ?? ""}${error ? " invalid" : ""}`,
  });
  return (
    <div className={`field${wide ? " wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {control}
      {error ? (
        <span className="error" id={messageId}>
          {error}
        </span>
      ) : (
        hint && (
          <span className="hint" id={messageId}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}
