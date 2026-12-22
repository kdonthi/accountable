import { useEffect, useId, useRef, type ReactNode } from "react";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  side?: boolean;
  footer?: ReactNode;
}

/** A modal dialog, or a panel sliding in from the right with `side`. Escape closes it. */
export function Dialog({ title, onClose, children, side, footer }: Props) {
  const titleId = useId();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const first = box.current?.querySelector<HTMLElement>("input, select, textarea, button:not(.icon-btn)");
    (first ?? box.current)?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div className={`backdrop${side ? " side" : ""}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={side ? "side-panel" : "dialog"}
      >
        {side ? (
          <>
            <header>
              <h2 id={titleId}>{title}</h2>
              <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
                ×
              </button>
            </header>
            <div className="body">{children}</div>
            {footer && <footer>{footer}</footer>}
          </>
        ) : (
          <>
            <h2 id={titleId}>{title}</h2>
            {children}
            {footer && <div className="actions">{footer}</div>}
          </>
        )}
      </div>
    </div>
  );
}
