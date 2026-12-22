import { Link } from "react-router-dom";
import type { OrgRef } from "../lib/types";

/** An organization's name; a deleted one (a ghost) is struck through and marked (ORG-3). */
export function OrgName({ org, link = true }: { org: OrgRef; link?: boolean }) {
  if (org.deleted) {
    return (
      <span className="ghost-name">
        <s>{org.name}</s>
        <span className="deleted-tag">(deleted)</span>
      </span>
    );
  }
  if (!link) return <>{org.name}</>;
  return (
    <Link className="link" to={`/organizations/${org.id}`} onClick={(e) => e.stopPropagation()}>
      {org.name}
    </Link>
  );
}
