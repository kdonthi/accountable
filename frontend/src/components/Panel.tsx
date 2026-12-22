import type { ReactNode } from "react";

interface Props {
  title?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}

export function Panel({ title, aside, children, className = "" }: Props) {
  return (
    <section className={`panel ${className}`} aria-label={typeof title === "string" ? title : undefined}>
      {(title || aside) && (
        <div className="panel-head">
          {title && <h2 className="panel-title">{title}</h2>}
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}
