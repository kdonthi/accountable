import { useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const SECTIONS = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/organizations", label: "Organizations" },
  { to: "/contacts", label: "Contacts" },
  { to: "/deals", label: "Deals" },
  { to: "/pipeline", label: "Pipeline" },
];

/** The top bar with the five sections as tabs and a search box, as in mockup 4. */
export function AppShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  return (
    <>
      <header className="topbar">
        <span className="brand">Accountable</span>
        <nav aria-label="Sections">
          {SECTIONS.map((s) => (
            <NavLink key={s.to} to={s.to} end={s.end}>
              {s.label}
            </NavLink>
          ))}
        </nav>
        <form
          className="global-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <input
            className="search-box"
            type="search"
            aria-label="Search everything"
            placeholder="Search organizations, contacts, deals"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </form>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
