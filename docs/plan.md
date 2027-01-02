# Home Design Engine — Workbench implementation plan

Build a local editor that lets the founder design a home visually and hand an independent reviewer one reproducible housing document. Start with an empty 40-foot container in unincorporated Monterey County. The editor milestone ends when the reviewer and founder accept the same saved revision for the agreed scope.

**Follow Workbench in every phase.** Open [Workbench](mockups/workbench.html) before building or changing any screen. Match its layout, labels, spacing, colors, controls and click behavior wherever possible. Keep familiar controls in place when adding missing features. Follow `docs/spec.md` when the mockup conflicts with requirements. Start new designs empty. Keep accessibility and data integrity intact. Record deliberate differences and reasons in `docs/STATUS.md`.

For Systems, use [mockup E](mockups/systems-hybrid.html) inside the shared Workbench. Follow the [system definitions](spec.md#system-definitions) for supported objects, relationships, properties and rules. E’s fixtures and values belong in editable examples only.

## Files that change

Paths for later phases are proposed. Use `docs/intent.md` for the product goal, `docs/spec.md` for editor acceptance, and `docs/TECH_STACK.md` for tooling.

| Files | Responsibility |
| --- | --- |
| `package.json`, `package-lock.json`, `pyproject.toml`, `uv.lock`, `frontend/package.json`, `frontend/vite.config.ts` | Set up the npm workspace, React and TypeScript, Python 3.12 with uv, and local dev, test and sample-data commands. |
| `backend/main.py`, `backend/store.py` | Serve the FastAPI JSON endpoints. Store working copies, immutable commits and pinned resources together in SQLite through SQLAlchemy Core. |
| `backend/spaces.py`, `frontend/src/rooms.ts`, `frontend/src/RoomTools.tsx`, `frontend/src/Canvas.tsx` | Derive enclosed spaces from wall geometry. Place room uses, edit shared boundaries and preview enclosures. |
| `backend/diagram.py`, `frontend/src/diagram.ts`, `frontend/src/DiagramLayer.tsx`, `frontend/src/snap.ts`, `frontend/src/Plan.tsx`, `frontend/src/Properties.tsx`, `backend/dsl.py`, `docs/dsl-spec.md` | Keep physical placement separate from Diagram tools. Resolve measurement anchors, edit geometry and preserve view annotations across exports. |
| `backend/house.py`, `backend/dsl.py`, `backend/catalog.py` | Own identities, geometry, reference resolution, class definitions, overrides and lossless text import and export. Pin system definitions and preserve typed relationships on Items. |
| `frontend/src/Workbench.tsx`, `frontend/src/Properties.tsx`, `frontend/src/Plan.tsx`, `frontend/src/Model.tsx`, `frontend/src/workbench.css` | Implement the shared selection, right panel, accessible controls, dimensioned plan and cutaway using `docs/mockups/workbench.html` and `docs/BRAND.md` as references. |
| `frontend/src/Systems.tsx`, `frontend/src/Properties.tsx`, `frontend/src/Plan.tsx` | Share selection between E’s sidebar, canvas, relationship rows and inspector. Use each system’s definition to offer appropriate tools, fields and compatible endpoints. |
| `frontend/src/History.tsx`, `frontend/src/Classes.tsx`, `frontend/src/DesignText.tsx`, `frontend/src/Review.tsx` | Support revision comparison, class and material editing, DSL drafts, proposal approval and evidence review. |
| `backend/routing.py`, `backend/proposals.py`, `backend/validation.py`, `backend/evidence.py` | Resolve service paths, calculate effects, validate proposals and trace package inputs to their sources. |
| `backend/tests/`, `frontend/src/*.test.tsx`, `playwright.config.ts`, `e2e/`, `docs/STATUS.md` | Add automated proof as each phase lands. Record run instructions, tested behavior and remaining gaps. |

**Capability work.** Use `backend/catalog.py`, `backend/systems.py` and `backend/dsl.py` for shared rules. Use `frontend/src/Classes.tsx`, `Properties.tsx`, `Systems.tsx` and `network.ts` for inheritance and search. Extend `backend/examples.py`, backend tests, Vitest and Playwright.

## Order of work

For each new Workbench step, add an editable example in Library → Construction examples. Give it one action to try and an expected result. Test that action in Playwright and confirm a fresh copy starts unchanged before checking off the step.

Follow the [architectural diagram priorities](spec.md#architectural-diagrams) in order. P0 covers measurement and notes. P1 adds circulation and structural inputs. P2 covers site context and later drawing generation. P3 stays outside the container MVP.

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
  - [x] Match the Workbench layout before adding features.
    - [x] Keep the header, central canvas, bottom tools, room shortcuts, zoom and status footer in place.
    - [x] Keep Properties, DSL and Review in the right panel. Keep Systems and Compare inside Workbench.
    - [x] Match the selection flow. Click a letter, line or bend to inspect it. Choose Start route to draw.
  - [x] Build the basic plan with overall dimensions and an editable 3D view.
    - [x] Start with an empty container. Support wall-first and room-first editing, including shared spaces.
      - [x] Pick a use. Click empty floor. Show dotted edges. Block nested and overlapping rooms.
      - [x] Click floor or label. Rename, resize or delete. Keep objects and walls. Undo restores the room.
      - [x] Preview an enclosure with draggable edges and live dimensions. Reuse existing spans. Confirm once or cancel.
      - [x] Draw partitions by clicking start and end. Detect closed spaces and offer to name them. Recompute adjacent areas and keep labels when removing a divider.
      - [x] Offer Bath fixture suggestions individually. Leave coordinated proposals for Phase 3.
    - [x] Add openings, roof changes and decks. Keep living space inside the shell.
    - [x] Connect Browse and both views to one Properties panel. Support keyboard and numeric edits and protect pending work when switching tabs.
  - [x] Implement Classes and materials.
    - [x] Create a material and class together, then place multiple instances.
    - [x] Open an existing class from the header and from Properties. Preview affected items before applying a design-specific catalog revision.
    - [x] Preserve placed sizes and explicit choices. Update inherited materials, schedules and quantities. Export the catalog alongside the DSL.
  - [x] Place items in available space on selection and allow immediate dragging without a coordinate prompt.
  - [x] Show alignment guides for dragging and wall drawing. Allow free placement and exact numeric edits.
  - [x] **P0 — Make the plan measurable.**
    - [x] Derive wall, room, opening and clearance measurements. Show room areas in m² or sq ft. Reveal full dimensions on demand.
    - [x] Add Diagram → Dimension. Snap to features or choose free points. Keep clean ticks and let users move labels.
    - [x] Edit a length. Preview what moves, confirm or cancel, then support Undo. Explain fixed dimensions.
    - [x] Add labels and linked callouts. Offer proposed property changes separately from notes and professional verification.
  - [x] **P1 — Explain circulation.**
    - [x] Add shaded zones and directional flow arrows to Diagram. Allow a zone to span rooms.
    - [x] Check existing door swing arcs for collisions and flag missing clearance evidence.
  - [ ] **[Verify Phase 2](phase-2-signoff.md).** Have the founder furnish a home visually, edit a class from both entry points and locate the same item in both views after reopening. Measure and move a divider, then reopen its callout and circulation overlay.
- [x] **Phase 2 extension — Structure and drawing references (P1)**
  - [x] Add columns, beams and supports to Structure first. Record bearing points and missing engineering inputs. **Example 1 · Posts and beam**
  - [x] Add skylights, soffits and applicable voids. Derive overhead lines from height and show void symbols. **Example 2 · Overhead and openings**
  - [x] Add grid snapping, section cuts and elevation markers through view controls. Save the linked view definitions. **Example 3 · Sections and elevations**
  - [x] **Verify the extension.** Snap a column to an axis, reopen the saved cut and check its direction and target. Confirm hiding the grid leaves quantities unchanged. **Example 4 · Grid alignment check**
- [x] **Phase 3 — Connect systems and review proposed changes**
  - [x] **Define each system once.** Start with Plumbing and a sink shared across services.
    - [x] Specify participating Item classes, ports, relationship verbs, direction, object and connection fields, units and compatibility rules. Use the same definitions for editing and validation.
    - [x] Store each connection once with a stable ID on its source Item. Derive incoming and mutual links. Preserve references, values and definition versions through DSL export, reopen and history.
  - [x] **Build E’s Systems workspace.** Show the empty state and Add system gallery. Choose the active system and service before editing. Keep optional systems out of new houses until chosen.
    - [x] Synchronize the expandable sidebar and service selector. Keep overlay eyes and Layers independent of editing. Separate floor plans, site sketches and unscaled schematics.
    - [x] Select objects, ports, lines, bends and relationship rows by mouse or keyboard. Show location separately from system scope. Group object connections by meaning in Properties.
    - [x] Preview New relationship with compatible endpoints and a labeled preview line. Offer system-specific fields, explain invalid pairs and support create, edit, cancel, remove, undo and redo.
  - [x] **Exercise all eight definitions with editable examples.** Use [E’s examples](mockups/systems-relationships/) as interaction references. Determine which services apply to the actual design separately.
    - [x] **Plumbing · P01.** Connect the same sink to cold water, hot water and waste. Change pipe material and check slope where applicable. Flag a missing vent.
    - [x] **Electrical · E01.** Expand panel → circuit → device. Reassign a light and verify its switch control survives. Edit control mode independently.
    - [x] **HVAC · M01.** Follow equipment → branch → diffuser. Edit airflow and duct shape. Flag an unserved terminal.
    - [x] **Communications.** Connect an access point through a network switch. Edit speed and medium. Exclude wireless links from cable totals.
    - [x] **Fire and safety.** Link two alarms and edit the group. Prevent a second link in reverse. Keep coverage review separate.
    - [x] **Gas.** Trace meter → valve → appliance. Change pipe diameter and flag incompatible fuel types.
    - [x] **Site utilities.** Trace main → boundary → entry. Edit route type and flag missing survey evidence.
    - [x] **Energy.** Connect an inverter to storage. Edit the interface and rating. Check compatibility independently of the energy report.
  - [x] **Coordinate physical routes.** Keep logical relationships separate from physical paths.
    - [x] Store ordered segments and explicit junctions. Check continuity and count shared segments once. Show missing paths without inventing lengths.
    - [x] Inspect by default. Require an explicit action to start drawing.
    - [x] Suggest initial paths and allow manual edits to branches, elevations and destinations.
  - [x] Add proposal review and approval.
    - [x] Suggest bathroom contents and feasible layout or routing alternatives. Show effects on assemblies, quantities and checks.
    - [x] Check AI suggestions with reproducible methods. Recalculate after partial rejection and request fresh approval.
    - [x] Save pending manual work separately. Commit each approved AI batch once.
  - [x] **Verify Phase 3.** Move a sink, reject one route and approve another. Confirm its ID and service intent survive, the plan and quantities agree, and missing routes remain visible.
- [ ] **Systems follow-up after visual review.** Drag a placed component directly on the canvas. Keep its ID and connections, flag affected physical routes as stale and let Undo restore the previous position and routes.
- [ ] **Phase 3 extension — Find what can connect.** Keep the defaults useful without editing rules. Finish before Phase 4 evidence review.
  - [ ] **Set defaults by type.** Pin capabilities and rules with the catalog. Match roles, service, direction, required or optional ports and connection limits. Use the same rules in the picker, DSL and validation.
  - [ ] **Reuse defaults for custom types.** Choose a base type or supported capabilities in Classes. Show what gets inherited and which placed items would change. Never guess from a name or silently drop a link. Defer a full rule editor and AI rule changes.
  - [ ] **Find connections from Properties.** Group existing links and missing connections by purpose. Replace the Host list with searchable choices. Search by room, type or name. Rank nearby matches first. Explain blocked choices and offer to create a compatible item when none exists.
  - [ ] **Connect once.** Infer the relationship when only one fits. Ask when several fit. Preview the direction, service and fields before confirming. Keep both endpoints in sync. Keep wall joins geometric.
  - [ ] **Check the drawings separately.** Trace support → column → beam, missing sink waste and appliance → outlet → circuit. Keep alignment, routing and engineering evidence separate from compatibility.
  - [ ] **Prove it with editable examples.** Extend Posts and beam, Plumbing and Electrical. Include a custom dishwasher. Run the tests below before checking off this extension.
- [ ] **Phase 4 — Establish evidence and review the saved revision**
  - [ ] **P2 — Orient the plan.** Derive parcel lines, setbacks and north from site inputs. Show assumptions and missing sources. Keep the scale bar accurate across zoom levels.
  - [ ] Trace every output in `docs/intent.md` and every entry in `docs/requirements/monterey.js` to saved facts, versioned evidence or reproducible calculations.
    - [ ] Cover architecture, site, foundations, structure, safety, services, energy, materials, assembly details, future installation sequences and validation.
    - [ ] Record triggers, justified exclusions, missing facts, affected outputs and who can resolve each gap.
  - [ ] Implement validation and site adaptation.
    - [ ] Apply the geometry and site checks in `docs/rule-engine-spec.md`. Add parcel evidence without overwriting the generic design.
    - [ ] Preview regulations from pasted text or text PDFs. Keep proposed rules separate from active reviewed checks.
  - [ ] **Verify Phase 4.** Obtain both reviews on the same saved revision.
    - [ ] Run `agents/completeness/AGENTS.md` on the reopened export and resolve every gap within the agreed scope.
    - [ ] Record the founder’s decision on that revision. Repeat both reviews after design changes.

- [ ] **After editor acceptance — Generate drawings (P2)**
  - [ ] Generate architectural, structural, system and site views from one revision. Follow section references in both directions. Use sheet scale on exports.
  - [ ] Move one window and regenerate the affected plans, elevations, sections and schedule. Check each against the saved opening.
  - [ ] Follow through with PDFs, construction sheets, illustrated instructions and evaluation of generated drawings.
- [ ] **Beyond the container MVP (P3)**
  - [ ] Add sun paths, wind arrows, view cones and people or cars for scale as optional overlays.
  - [ ] Extend the level model before adding stairs, UP/DN arrows and multilevel voids.

## Risks

- **A compatible item can still be wrong for the job.** Check placement, paths and engineering evidence separately. Pin the rules so old revisions reopen unchanged. Flag affected links before a class edit.

- **A dimension can drift from the design.** Store its anchors and derive the value. Flag a missing target. Keep annotations out of physical quantities and prevent a callout from silently changing a structural decision.

- **A mockup can suggest behavior that users cannot reproduce.** Treat class editing as unverified until both entry points work in a clean browser session and the founder can repeat the edit.
- **The DSL can lose information.** Compare resolved facts after export and import. Report missing resources by version and affected output. Never substitute the current catalog or rely on a previous AI response.
- **A change can leave stale calculations or approvals.** Track dependencies from inputs to results, invalidate only affected evidence and reject proposals based on an older revision. Preserve the working copy after failed requests.
- **A diagram can look complete while a physical route is missing.** Check continuity, elevations, interfaces and service endpoints independently of visibility. Count shared segments once. Keep unknown lengths unknown.
- **A valid link can hide missing evidence.** Report open sizing, load, coverage and survey inputs against the affected output. A hidden or undrawn system cannot silently become inapplicable.
- **A generic draft can be mistaken for site approval.** Housing classification, governing code path, roof evidence and ground conditions remain open. Keep assumptions visible. Allow draft saves with regulatory conflicts while blocking final completion. A successful editor review grants no construction authorization.

## Proof

- [ ] **Capabilities · Unit tests.** Check inherited defaults, unknown types, required and optional ports, direction, duplicates, limits, cycles, alternate roles and unchanged pinned revisions. Match DSL validation to picker results.
- [ ] **Capabilities · Playwright.** Search from a column, exclude a rug and flag a misaligned support. Create a dishwasher class, connect power, water and waste, and check missing links. Try an ambiguous connection, cancel, undo, export and reopen. Verify the same IDs, links and open checks.

**At the end of every phase**, the implementing agent must run Playwright in Chrome. Add or update tests for the phase’s workflows, exercise them on an isolated database and inspect screenshots for changed screens. Fix failures and rerun. Record the results and any untested behavior in [STATUS.md](STATUS.md). Keep founder sign-off separate.

These are planned tests. Run them through `npm test` with a separate test database. Playwright Test starts the local app in installed Chrome. Use fixed proposal responses for repeatable approval and failure cases.

**Unit tests — pytest**

- **Diagram data.** Round-trip snapped and free endpoints, note targets and cut references. Recompute distances and clipped areas after edits. Check unit conversion, broken links, door swing intersections and unchanged takeoffs when zones overlap.

- **Document and history.** Round-trip all five concepts, exact units, overrides and references. Reject duplicate IDs, cycles, missing hosts and stale writes. Simulate a failed commit and verify that neither state nor history advances.
- **Geometry and catalog.** Check shared areas, containment and overlapping openings under MC02–04. Reject reserved or duplicate class IDs, invalid dimensions, unknown materials and edits that invalidate an override. Verify window deductions and shared quantities.
- **Services and proposals.** Check port compatibility, directed continuity, branches and crossings. Distinguish control links from physical paths. Test partial rejection, stale approvals, missing calculations and failed requests.
- **System definitions.** Test one valid and one invalid pair per system. Check units, duplicate links, mutual links, changes of source and shared segment edits. Reopen the DSL and independently trace P01 sink branches, M01 terminals and E01 circuit membership and controls. Remove a required link and verify the affected output is flagged.
- **Evidence.** Exercise MC07–08 with missing, conflicting and supported evidence. Change roof loads, supports, sleeping areas, glazing and equipment demand. Verify affected structural, safety, energy and circuit findings reopen. Removing a rule source must leave an unresolved finding.

**Unit tests — Vitest**

- Verify each definition selects the correct tools, endpoint choices and property fields. Check that a line and its row share a selection, preview differs from switch control, and switching services cannot silently discard pending edits.

- **Diagram controls.** Check snap tolerance at different zoom levels, free placement, tick and label offsets, fixed endpoints, preview cancellation and scale bar updates.

- Verify selection by pointer and keyboard, including adjacent markers, a hidden selection, Properties reopening and synchronized bend highlighting. Inspection and filters must leave the document unchanged.
- Verify invalid DSL drafts survive tab changes, class previews identify inheriting instances, cancel discards pending changes and revision comparisons show affected items and outputs.

**Check Workbench after each UI change.** Use the same sample house, selection and 1440 × 900 viewport for both versions. Capture matching states in Playwright. Compare against `workbench.png`, `workbench-connections.png`, `fixture-classes.png` and `custom-class.png` in `docs/mockups/`. Use Workbench for 3D and Compare. Use mockup E for Systems. Replay the same clicks and keyboard actions. Check focus, highlighted objects and panel contents. Fix unexplained differences before closing the phase.

**End-to-end tests — Playwright**

- [x] **Phase 2 diagrams.** Snap a dimension, bypass snapping with Alt and move its label. Preview a change from 2,400 to 2,600 mm. Cancel, confirm, undo and reopen. Check both rooms and the 200 mm divider move against saved geometry.
- [x] **Notes and flow.** Follow a pinned note after a move, decline a property proposal and delete the target. Verify the warning. Toggle a Wet zone and flow arrow across two rooms. Check totals and service connections.
- [x] **Structure.** Snap a column and wall to the grid, change cut height, save and reopen section and elevation markers. Check quantities with the grid hidden.
- [ ] **Site.** Start without a parcel, add orientation and survey evidence, then check north, setbacks and scale at two zoom levels.

**Phase 3 Playwright proof.** [Results and limits](STATUS.md#phase-3--systems-and-proposal-review) · 15 Systems tests passed in Chrome. [Walk through all eight studies](phase-3-signoff.md). AI input used a fixed JSON component list, checked locally.  Compare Systems with [E](mockups/systems-hybrid.html), including the [panel](mockups/systems-hybrid-panel.png), [light](mockups/systems-hybrid-light.png) and [selected pipe](mockups/systems-relationships/sink.png). Start empty, add a system and verify no example data appears. For each of the eight examples above, create a link, cancel a change, edit by line and row, save, reopen, remove and undo. Check both endpoints, the correct properties and unchanged unrelated links. Repeat the electrical test with a switch control and a power assignment.

**Core workflows**

1. Start empty. Place Living and Kitchen without walls. Reject a room inside Living. Resize a dotted boundary, reload, delete and undo. Preview, resize, cancel and confirm an enclosure. Check shared areas after moving and deleting a wall. Build a bathroom both ways, review an undersized alternative, add a window, roof change and deck, and reject an extension of living space beyond the shell.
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
