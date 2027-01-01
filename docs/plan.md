# Home Design Engine — Workbench implementation plan

Build a local editor that lets the founder design a home visually and hand an independent reviewer one reproducible housing document. Start with an empty 40-foot container in unincorporated Monterey County. The editor milestone ends when the reviewer and founder accept the same saved revision for the agreed scope.

**Follow Workbench in every phase.** Open [Workbench](mockups/workbench.html) before building or changing any screen. Match its layout, labels, spacing, colors, controls and click behavior wherever possible. Keep familiar controls in place when adding missing features. Follow `docs/spec.md` when the mockup conflicts with requirements. Start new designs empty. Keep accessibility and data integrity intact. Record deliberate differences and reasons in `docs/STATUS.md`.

## Files that change

Paths for later phases are proposed. Use `docs/intent.md` for the product goal, `docs/spec.md` for editor acceptance, and `docs/TECH_STACK.md` for tooling.

| Files | Responsibility |
| --- | --- |
| `package.json`, `package-lock.json`, `pyproject.toml`, `uv.lock`, `frontend/package.json`, `frontend/vite.config.ts` | Set up the npm workspace, React and TypeScript, Python 3.12 with uv, and local dev, test and sample-data commands. |
| `backend/main.py`, `backend/store.py` | Serve the FastAPI JSON endpoints. Store working copies, immutable commits and pinned resources together in SQLite through SQLAlchemy Core. |
| `backend/house.py`, `backend/dsl.py`, `backend/catalog.py` | Own identities, geometry, reference resolution, class definitions, overrides and lossless text import and export. |
| `frontend/src/Workbench.tsx`, `frontend/src/Properties.tsx`, `frontend/src/Plan.tsx`, `frontend/src/Model.tsx`, `frontend/src/workbench.css` | Implement the shared selection, right panel, accessible controls, dimensioned plan and cutaway using `docs/mockups/workbench.html` and `docs/BRAND.md` as references. |
| `frontend/src/History.tsx`, `frontend/src/Classes.tsx`, `frontend/src/DesignText.tsx`, `frontend/src/Systems.tsx`, `frontend/src/Review.tsx` | Support revision comparison, class and material editing, DSL drafts, routing, proposal approval and evidence review. |
| `backend/routing.py`, `backend/proposals.py`, `backend/validation.py`, `backend/evidence.py` | Resolve service paths, calculate effects, validate proposals and trace package inputs to their sources. |
| `backend/tests/`, `frontend/src/*.test.tsx`, `playwright.config.ts`, `e2e/`, `docs/STATUS.md` | Add automated proof as each phase lands. Record run instructions, tested behavior and remaining gaps. |

## Order of work

- [x] **Phase 1 — Save and reopen one authoritative document**
  - [x] Set up the local application and test database.
    - [x] Connect the React Workbench to FastAPI and SQLite.
    - [x] Configure the dev, test and sample-data commands.
  - [x] Define the saved document using `docs/entities.md`.
    - [x] Give House, Room, Item, Material and View stable IDs. Separate room membership from physical hosting.
    - [x] Preserve units, datum, assumptions, overrides and exact resource versions.
    - [x] Extend `docs/dsl-spec.md` where needed to round-trip every required fact. Keep invalid drafts separate from the valid model.
  - [x] Implement the library and revision history.
    - [x] Support working edits, undo, redo and manual batch saves with decision summaries.
    - [x] Check the base revision before writing. Make copies independent and restore earlier states as new commits.
  - [x] **Verify Phase 1.** Restart, reopen an export using only pinned resources, compare revisions and restore a copy without changing the original history.
- [ ] **Phase 2 — Design a home in Workbench**
  - [ ] Match the Workbench layout before adding features.
    - [ ] Keep the header, central canvas, bottom tools, room shortcuts, zoom and status footer in place.
    - [ ] Keep Properties, DSL and Review in the right panel. Keep Systems and Compare inside Workbench.
    - [ ] Match the selection flow. Click a letter, line or bend to inspect it. Choose Start route to draw.
  - [ ] Build the dimensioned plan and editable 3D view.
    - [ ] Start with an empty container. Support wall-first and room-first editing, including shared spaces.
    - [ ] Add openings, roof changes and decks. Keep living space inside the shell.
    - [ ] Connect Browse and both views to one Properties panel. Support keyboard and numeric edits and protect pending work when switching tabs.
  - [ ] Implement Classes and materials.
    - [ ] Create a material and class together, then place multiple instances.
    - [ ] Open an existing class from the header and from Properties. Preview affected items before applying a design-specific catalog revision.
    - [ ] Preserve placed sizes and explicit choices. Update inherited materials, schedules and quantities. Export the catalog alongside the DSL.
  - [ ] **Verify Phase 2.** Have the founder furnish a home visually, edit a class from both entry points and locate the same item in both views after reopening.
- [ ] **Phase 3 — Connect systems and review proposed changes**
  - [ ] Build plumbing, mechanical and electrical views, filters and overlays.
    - [ ] Store directed connections on source items and physical paths as ordered segments.
    - [ ] Inspect endpoints, lines and bends by default. Require an explicit action to start drawing.
    - [ ] Suggest initial paths and allow manual edits to branches, elevations and destinations.
  - [ ] Add proposal review and approval.
    - [ ] Suggest bathroom contents and feasible layout or routing alternatives. Show effects on assemblies, quantities and checks.
    - [ ] Check AI suggestions with reproducible methods. Recalculate after partial rejection and request fresh approval.
    - [ ] Save pending manual work separately. Commit each approved AI batch once.
  - [ ] **Verify Phase 3.** Move a sink, reject one route and approve another. Confirm its ID and service intent survive, the plan and quantities agree, and missing routes remain visible.
- [ ] **Phase 4 — Establish evidence and review the saved revision**
  - [ ] Trace every output in `docs/intent.md` and every entry in `docs/requirements/monterey.js` to saved facts, versioned evidence or reproducible calculations.
    - [ ] Cover architecture, site, foundations, structure, safety, services, energy, materials, assembly details, future installation sequences and validation.
    - [ ] Record triggers, justified exclusions, missing facts, affected outputs and who can resolve each gap.
  - [ ] Implement validation and site adaptation.
    - [ ] Apply the geometry and site checks in `docs/rule-engine-spec.md`. Add parcel evidence without overwriting the generic design.
    - [ ] Preview regulations from pasted text or text PDFs. Keep proposed rules separate from active reviewed checks.
  - [ ] **Verify Phase 4.** Obtain both reviews on the same saved revision.
    - [ ] Run `agents/completeness/AGENTS.md` on the reopened export and resolve every gap within the agreed scope.
    - [ ] Record the founder’s decision on that revision. Repeat both reviews after design changes.

PDF production, construction sheets, illustrated instructions and evaluation of generated drawings follow this milestone.

## Risks

- **A mockup can suggest behavior that users cannot reproduce.** Treat class editing as unverified until both entry points work in a clean browser session and the founder can repeat the edit.
- **The DSL can lose information.** Compare resolved facts after export and import. Report missing resources by version and affected output. Never substitute the current catalog or rely on a previous AI response.
- **A change can leave stale calculations or approvals.** Track dependencies from inputs to results, invalidate only affected evidence and reject proposals based on an older revision. Preserve the working copy after failed requests.
- **A diagram can look complete while a physical route is missing.** Check continuity, elevations, interfaces and service endpoints independently of visibility. Count shared segments once. Keep unknown lengths unknown.
- **A generic draft can be mistaken for site approval.** Housing classification, governing code path, roof evidence and ground conditions remain open. Keep assumptions visible. Allow draft saves with regulatory conflicts while blocking final completion. A successful editor review grants no construction authorization.

## Proof

These are planned tests. Run them through `npm test` with a separate test database. Playwright Test starts the local app in installed Chrome. Use fixed proposal responses for repeatable approval and failure cases.

**Unit tests — pytest**

- **Document and history.** Round-trip all five concepts, exact units, overrides and references. Reject duplicate IDs, cycles, missing hosts and stale writes. Simulate a failed commit and verify that neither state nor history advances.
- **Geometry and catalog.** Check shared areas, containment and overlapping openings under MC02–04. Reject reserved or duplicate class IDs, invalid dimensions, unknown materials and edits that invalidate an override. Verify window deductions and shared quantities.
- **Services and proposals.** Check port compatibility, directed continuity, branches and crossings. Distinguish control links from physical paths. Test partial rejection, stale approvals, missing calculations and failed requests.
- **Evidence.** Exercise MC07–08 with missing, conflicting and supported evidence. Change roof loads, supports, sleeping areas, glazing and equipment demand. Verify affected structural, safety, energy and circuit findings reopen. Removing a rule source must leave an unresolved finding.

**Unit tests — Vitest**

- Verify selection by pointer and keyboard, including adjacent markers, a hidden selection, Properties reopening and synchronized bend highlighting. Inspection and filters must leave the document unchanged.
- Verify invalid DSL drafts survive tab changes, class previews identify inheriting instances, cancel discards pending changes and revision comparisons show affected items and outputs.

**Check Workbench after each UI change.** Use the same sample house, selection and 1440 × 900 viewport for both versions. Capture matching states in Playwright. Compare against `workbench.png`, `workbench-connections.png`, `fixture-classes.png` and `custom-class.png` in `docs/mockups/`. Compare 3D, Systems and Compare directly with the live mockup. Replay the same clicks and keyboard actions. Check focus, highlighted objects and panel contents. Fix unexplained differences before closing the phase.

**End-to-end tests — Playwright**

1. Start empty. Build a bathroom both ways, review an undersized alternative, add a window, roof change and deck, and reject an extension of living space beyond the shell.
2. Create Black walnut and SideTable together. Place two tables and check the count. Edit Rug from the header and Properties. Change an inherited surface, preserve an explicit override, reset it, undo, redo and reopen the exported catalog and DSL.
3. Locate one sink by room, system, plan and cutaway. Follow a tee to a bend and destination. Cancel drawing, hide drainage and overlay other trades. Confirm no connections or quantities changed.
4. Move the sink, reject part of the proposal and approve the revision. Interrupt a request and retry. Verify one manual commit and one approved AI commit, then restart, compare, restore and edit a copy independently.
5. Switch between visual and text edits. Break the DSL, confirm the valid plan remains intact, correct it and reopen the export in a clean session. Remove a required resource and verify the editor names it.
6. Add a parcel and replace assumed grade and utility endpoints. Verify dependent findings refresh. Preview an unreviewed regulation and save a violating draft without changing active rules or permitting final completion.
7. Audit a copy missing a section, a drain route and a window attachment, with an unanswered trigger and an outdated calculation. Confirm the report identifies each affected output. Restore only the drain and verify unrelated findings remain open.

**Founder review.** On the same revision as the independent audit, complete the visual workflow, inspect a proposed change and explain an outstanding assumption. Record acceptance or requested revisions. Automated tests cannot substitute for this decision.

## Addendum — Nice to have

- [ ] **Use the [Eraser DSL](eraser/dsl.md) to make house plans easier to edit by hand.**
  - [ ] Adapt Eraser’s syntax so someone can find a window by name and change its width without rewriting the rest of the line. Keep existing `.home` files readable.
  - [ ] Follow [Eraser’s editing approach](eraser/editing.md). Selecting a window highlights its text. Moving it on the plan updates only its position. Preserve comments, formatting, IDs and units.
  - [ ] **Try it with two identical windows.** Change W1’s width by hand, move it visually, save and reopen. Verify the floor plan and window schedule agree on W1’s new width, its wall and offset stay correct, and W2 stays unchanged.
