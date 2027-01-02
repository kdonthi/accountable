# Home Design Engine

## Workbench · Hybrid

The [Workbench](phase-3-toolbar.png) now follows [study D](research/workbench-hybrid.png) across Plan, 3D, Systems and Compare. The [brand guide](BRAND.md) covers the navy workspace, lime selection, compact tools and warm Properties panel. [Compare the studies](research/workbench-styles.html).

The Plumbing study shows a kitchen sink and its connected tee on the full plan. The selected name and leader come from the model. P01 still uses the saved object IDs, endpoints and route geometry. Styling adds no construction inputs and leaves unverified vent paths open for review. The [planned capability extension](spec.md#object-capabilities-and-connections) remains open before Phase 4.

The production build, 46 backend tests, 16 frontend tests and 42 Chrome Playwright tests passed. Header and control sizing checks cover all eight systems at 1024, 1280 and 1440 px. [See the relationship menu at 1024 px](phase-3-relationships.png).

## Phase 3 · Systems and proposal review

Click the pencil by the object heading in Properties to [rename an object](rename-object.png). Use **Save name** or press Enter. **Use generated name** removes an override. A connected sink retains its ID, class and plumbing links through renaming, saving and reopening.

The [DSL preview](dsl-preview.png) updates Plan, 3D or Systems after a typing pause. Review the proposed changes and switch between preview and current design. Invalid drafts show errors and block Apply. **Discard** leaves history alone. **Apply draft** creates one undoable change.

Workbench uses location names such as **Kitchen sink** across the plan, 3D, Properties, Browse, Systems, Review and revision comparisons. Matching names get numbers in design order. Expand **Advanced properties** to copy a stable ID. Room labels can change without breaking the links used for P01, E01 and M01. The DSL and exports retain their IDs.

Visual review comes first. For now, select a system node, choose **Move component** in Properties and click its new position. Direct dragging is a [planned follow-up](plan.md).

The [Systems toolbar](phase-3-toolbar.png) shows component icons for the active service. Hover or focus to see each name. **New relationship** requires an available pair. In Properties the pair must include the selected component. Hover or focus the disabled control for guidance. Saved connections and drawing inputs are unchanged. The production build and 29 Systems and visual Playwright tests passed, including the empty, single-component, available and already-connected states.

The system picker shows each system’s icon, name and services. Removed the repeated sample diagrams and verified all eight cards in Chrome. Playwright passed the empty-design workflow through adding Plumbing and HVAC.

Use the [Phase 3 sign-off walkthrough](phase-3-signoff.md) for the eight studies. **Components & relationships** opens a dropdown for the active service. Each connection appears once under its starting component. Alarm peers can inspect the same link from either end in Properties. This changes navigation only. Saved links, route lengths and drawing inputs stay the same.

Open [Workbench](http://127.0.0.1:5180/) and choose **Library → Construction examples**. Each study opens a new editable copy. Start with Plumbing, Electrical or HVAC to compare overlays. Start with a new design to see the empty gallery. The [mockup E](mockups/systems-hybrid.html) layout now uses the real Workbench header, revision controls, measured plan, DSL and Review. The app separates electrical Power from Lighting control and adds Vent to Plumbing.

| Study | Try it | Expected result |
| --- | --- | --- |
| Plumbing | Select Kitchen sink, follow its tee, then move the sink in Plan | The old path goes stale. Review alternatives before using a new length. |
| Electrical | Select a light, change its circuit, then select its switch link | The panel schedule changes. The switch still controls the same light. |
| HVAC | Connect the spare diffuser and enter airflow | The missing connection warning clears once the branch reaches the air handler. |
| Communications | Connect the spare jack, then change the medium to wireless | No cable length is counted for the wireless link. |
| Fire and safety | Edit an alarm group | The peer sees the same link. A reverse duplicate is invalid. |
| Gas | Change the supply to a fuel inconsistent with the meter | The editor explains the conflict and keeps the last valid design. |
| Site utilities | Connect a second entry | The site sketch remains unscaled and survey evidence stays open. |
| Energy | Change the inverter port feeding the example panel to DC | The example flags an incompatible interface. |

Choose **Review → Propose bathroom** for local layout alternatives. In **Review an AI suggestion**, load a JSON list such as `["Toilet","Vanity","Light"]`. The editor accepts component choices only, recalculates placement and suggested links to available equipment, and asks for approval again after a change. No live AI provider or external upload is involved. An approved batch and any pending manual edits receive separate revisions in one transaction.

The saved [system relationships](dsl-spec.md#system-relationships) support P01 supply, drainage and vent tracing, E01 panel membership and switch controls, and M01 equipment and terminal relationships. Version 1 uses service and direction to identify ports and measures XYZ centerlines between item centers. Exact shared segments count once per service. Physical fit through assemblies, engineered port offsets, penetrations, clearances, loads, sizing, alarm coverage, site evidence and energy performance still need review. Routing offers two orthogonal alternatives and manual sketches. These are illustrative layouts. Package generation and independent evidence review are later phases.

**Verification.** The production build and 104 tests passed across the full run and an additional 3D and Systems preview check. This includes 46 pytest tests, 16 Vitest tests and 42 Playwright tests in installed Chrome with an isolated database. Compared 1440 × 900 screenshots with mockup E. Playwright checked service label fit at 1024, 1280 and 1440 px. The updated Undo test distinguishes removing a shower connection from removing the fixture. The 15 Systems browser tests cover eight editable copies, save and reopen, cancel, removal, undo, keyboard selection, overlays, control versus power, invalid connections and manual bends. The moved sink test excluded the stale length, rejected a preview, then approved a 2,820 mm path with separate manual and approved revisions. A fixed JSON suggestion tested invalid input, failed preview recovery, partial rejection and approval. No live model or professional evidence was tested. The suite reports a Starlette test client deprecation warning.

## Systems design review · prototype history

In [mockup E](mockups/systems-hybrid.html), select a line or relationship below the drawing to edit it. New relationship previews a compatible pair before saving. [Examples](mockups/systems-relationships/) cover all eight systems. Playwright checked create, cancel, save, revisit and remove for each. The fields illustrate P01 pipe data, M01 airflow and E01 circuit membership versus switch control. This is a UI study with temporary data. It does not verify engineering rules or regenerate drawings.

[E · Systems workbench](mockups/systems-hybrid.html) opens on the kitchen sink. Switch plumbing services, inspect open connections, edit sample pipe values and overlay other systems. Add system opens D’s gallery. The example illustrates P01 fixture connections without saving changes or verifying sizing, venting or slopes.

E now shows component and connection properties for all eight systems. The [panel](mockups/systems-hybrid-panel.png) groups devices by circuit. The [light](mockups/systems-hybrid-light.png) shows its power source separately from the switch that controls it. Playwright checked that moving L-04 to a different circuit preserves SW-03. This illustrates E01 panel schedule and lighting relationships. Loads, protection, cable routes and sizing evidence remain unverified.

[D · Systems studio](mockups/systems-combined.html) combines guided selection, sidebar overlays and canvas Properties. [Eight previews](mockups/systems-previews/) show plumbing, electrical, HVAC, communications, fire and safety, gas, site utilities and energy. Playwright checked selection, placement and reconnection in each. These are optional UI examples. For instance, the inlet → tee → sink links illustrate P01 traceability, but sizes, elevations and sizing evidence are missing. The mockup saves no revisions and does not verify drawing regeneration.

Three standalone Workbench mockups are ready for comparison. [Canvas](mockups/systems-canvas.html) uses a system picker and a right inspector. [Sidebar](mockups/systems-sidebar.html) keeps the systems list visible, supports overlays and moves properties below the drawing. [Guided](mockups/systems-guided.html) walks through system choice, components and connections. Select **Posts and beam** to try an empty start. Each HTML file has a matching PNG preview.

Playwright exercised placement, connecting, removing a link and creating a system in all three. The mockups use illustrative data, reset on reload and never touch saved homes. E was selected for the Systems workspace.

## Contextual layers

Plan, 3D, Systems and Compare share one navigation strip. Layers replaces the duplicate drawing selector and gathers visibility controls by context. Hide or reveal layers without changing the saved design. In the posts and beam study, turn on Dimensions to see bearing span, post spacing and support sizes. These are geometric measurements only.

Production build passed. All 69 tests passed (33 pytest, 12 Vitest, 24 Chrome Playwright). Verified combined plan overlays, hidden selections, structural dimensions, 3D and cold-water visibility.

## Workbench examples for the Phase 2 extension

The development server now reloads backend Python changes automatically. Restarted the stale API and verified that the live schema accepts all five example IDs. Both Library walkthroughs passed in isolated Chrome Playwright.

Open **Library → Construction examples**. Each selection creates an independent design from a saved home document. The existing egress study remains available.

| Step | Try it | Expected result |
| --- | --- | --- |
| 1 · [Posts and beam](../backend/resources/Bearings.home) | Enable Layers → Dimensions, inspect both bearings and switch to 3D. | The span and post centers coincide at 6,400 mm. Both supports measure 600 × 600 mm. Each post references a pad. Loads, connections and engineering evidence remain open for S02–S04. |
| 2 · [Overhead and openings](../backend/resources/Overhead.home) | Raise the plan cut from 1,200 to 2,100 mm. | The soffit becomes solid, the skylight stays dashed and the floor opening keeps its X. |
| 3 · [Sections and elevations](../backend/resources/References.home) | Follow A–A′, go back to Plan and select E1. | The linked A02–A03 definitions look east and north respectively. |
| 4 · [Grid alignment check](../backend/resources/Alignment.home) | Drag the right post to 2 / B, hide the grid, check Browse → Material takeoff and reopen C–C′. | The post’s west offset becomes 8,850 mm, the count stays at two and the cut faces west. Opening another example copy resets the offset to 7,850 mm. |

## Phase 2 extension — Structure and drawing references

Use **Add item → Structure** for columns, beams, supports, skylights, soffits and voids. Properties records member dimensions, elevations, bearing points and hosts. Review flags missing inputs and misaligned member bearings. S02–S04 still need verified loads, connections and engineering evidence. Default dimensions are illustrative.

Use **References** for cut height, labeled axes, section cuts and elevation markers. Drag the marker or enter an offset. A02–A03 references reopen the saved view definition and link back to its plan. Generated sheets come later. Grid visibility is local. Hold Alt or Option to bypass snapping.

Production build and 67 tests passed (33 pytest, 11 Vitest, 23 Chrome Playwright). Inspected the plan screenshots and reran the three extension browser tests after adding an explicit commit before reload. Verified grid snapping and bypass, stable quantities, overhead lines, void symbols, cutaway visibility, bearing warnings and two-way view references. Site verification and founder sign-off remain open.

## Egress and evacuation study

**Library → Construction examples → Egress & evacuation plan** creates a copy of [the container study](../backend/resources/Egress.home). It replaces the five trade examples in the picker and preserves existing copies. Inspired by Maryland reACT G-103 (page 5), the A05 study combines dashed interior travel and a solid exterior route. Review summarizes editable sketch lengths and nominal openings. The dwelling has one exterior door in this example. Secondary escape, clear widths, hazards and the proposed meeting point need review against actual conditions.

Production build and all 63 tests passed (32 pytest, 11 Vitest, 20 isolated Chrome Playwright). Inspected the plan screenshot. Tested the sample centerlines against fixture footprints and the bathroom doorway, then checked route editing, door movement, reload, missing exit and undo. Layout edits require a fresh path review. This example does not verify egress compliance.

## Phase 2 — P0 and P1 diagram tools implemented, founder walkthrough pending

- **Diagram** adds snapped or free dimensions, labels, pinned callouts, rectangular zones and reversible flow arrows. Move the text to adjust placement or the flow bend. Use **Layers** to combine dimensions, clearances and authored marks. Area units and visibility are local display choices.
- Select a dimension and preview a new length. Review the moving side, affected geometry, room areas, openings, gaps and quantities. Confirm makes one undoable edit. In A01, measured references follow model geometry. Missing targets require repair or removal.
- Swing checks use 90° plan sectors sampled every degree against wall centerlines, other swings and non-rug fixture footprints. The nearest gap is a plan distance. Finished faces, reviewed clearance rules and structural evidence remain open. The load-bearing callout proposes a wall property for explicit approval.
- Production build and all 61 tests passed (31 pytest, 11 Vitest, 19 isolated Chrome Playwright). Inspected the furnished plan, divider preview, opening and zone/flow screenshots. Verified cancel, invalid edits, undo, reload, lost references, proposal approval and rejection, area conversion, routing and takeoff preservation, and bundle reimport. Structural extension, sheet regeneration and founder acceptance remain open.

- End-of-phase Playwright verification is now required in [the plan](plan.md#proof) and [project instructions](../AGENTS.md). Inspected the selected room screenshot at 1440 × 900. Verified blocked nesting, resize without walls, reload, floor selection, Delete, Backspace, on-plan deletion, Undo and preservation of fixtures and walls.
- **Room** opens a visual picker. Click unassigned floor. Dotted areas can share an edge. Select exposed floor or a label to delete, rename, **Resize boundary** or **Enclose with walls**. Existing label-only plans infer boundaries until resized. Verify those inferred areas before using them for room schedules. Drag the handles to preview dimensions. Confirm adds only missing wall segments in one edit. Bath offers optional fixture placements.
- **Wall** accepts two clicks or a drag. Name space appears for an unnamed closed region. Shapely rebuilds regions from saved centerlines and reports one area per physical space. Moving shared endpoints updates adjoining walls. Removing a divider keeps room uses. Deleting a room releases membership references without deleting contents.

- **Add item** places and selects a new item directly. Drag to adjust, or use Properties for precise dimensions. Furniture uses available footprints in the selected space or the house. Rugs may sit under furniture. Openings and decks search for unused wall spans. Add item → Auto divider finds space for a full divider. Both Wall controls start drawing. Placement does not verify door swings, clearances or structural suitability.
- [Follow the founder walkthrough](phase-2-signoff.md). Plan and 3D now show crosshairs while moving items. Solid green guides show alignment within six screen pixels. Use the magnet by zoom or hold Option / Alt for free placement. Wall drawing uses the same guides. Properties and arrow keys bypass snapping.
- The interface saves only the resulting measurements. The opening schedule reads the same offset as the plan. Tests cover centered placement, free movement and exact offsets after reload. Structural suitability still requires evidence.

- Open [Workbench](http://127.0.0.1:5180/). Choose **Library → New design** for an empty shell. Draw a partition with **Wall**, or choose **Room** to label a space. Use **Add item** for fixtures, windows, doors, roof rise and decks. Drag in Plan or 3D. Arrow keys move the selected item by 10 mm, or 100 mm with Shift. Properties accepts measured edits.
- **Founder walkthrough** — Furnish a home visually. Create a material and class together in **Classes**, then place two items. Edit a definition from the header and from **Properties → Edit class**. Check the preview, schedule and material takeoff in Browse. Save, reopen and find the same item in Plan and 3D. Record acceptance or requested changes against the revision.
- Compared Playwright captures at 1440 × 900 with Workbench. The app keeps History in the header and uses measured, simplified cutaway geometry. Unknown window materials remain pending. Phase 2 introduced cold-water sketches. The Phase 3 controls above supersede the original device picker.
- **Limits** — The enclosure preview is rectangular. Free walls can have arbitrary endpoints. Area and bounds use centerlines pending verified wall build-ups. Roof editing sets one northward rise. A deck attaches to one exterior side. Checks flag open questions on drainage, supports and penetrations. No structural verification, automated furnishing or coordinated trade routing yet.
- Other coverage includes wall-first and room-first editing, movement, draft protection, connection inspection, class preview, invalid overrides, reset, takeoff, undo, import and stable IDs. Saved dimensions, item IDs and catalog pins support later floor plans and schedules. Independent package regeneration awaits drawing work.

## Phase 1 complete — local Workbench

- Run `npm ci` and `uv sync` from the repository root. Start with `npm run dev` and open [Workbench](http://127.0.0.1:5180). FastAPI listens on port 8010.
- Open Drift / 01 for a furnished example or create an empty shell from Library. Select a window, choose **Edit in DSL**, change its width, apply and save with a summary. Use History to compare or restore. Export the [revision bundle](dsl-spec.md#phase-1-revision-bundle) to reopen independently.
- SQLite stores applied edits, undo and redo, pinned resources and commits in `houseform.db`. Set `HOUSEFORM_DB` to use another path. Unapplied drafts live in the browser tab. Stop the server before `npm run seed`, which moves the existing database to a timestamped backup and creates a fresh sample.
- `npm run build` passed. `npm test` passed 14 backend, 2 frontend and 2 Playwright tests using isolated databases and installed Chrome. Covered restart, import without defaults, failed writes, stale tabs, comparison and restoring a copy without changing the original.
- Compared with the mockup at 1440 × 900. The measured plan, room shortcuts and right panel follow Workbench. Properties links to the DSL for edits. History adds saved revision comparison. Visual editing, class management, 3D and service routing await later phases. Sample dimensions are assumptions. The saved window position and size support future opening schedules. Structural suitability remains unverified.

The [optional plan addendum](plan.md#addendum--nice-to-have) proposes Eraser DSL syntax for hand edits. The current editor still uses the Phase 1 syntax.

## Prototype and specification notes

[Workbench](mockups/workbench.html) provides the shared editor reference. Use [E](mockups/systems-hybrid.html) for Systems.

The [implementation plan](plan.md) uses Workbench as the visual and interaction reference for every phase. Compare matching screenshots and user actions after UI changes. Class editing still needs verification in the founder’s workflow.

[Workbench](mockups/workbench.html) supports **Classes → New material** and [New class](mockups/custom-class.png). Apply changes, then place a generic fixture from **Add item → Custom classes**. Playwright verified creation, placement, undo, reload and catalog export. Custom geometry is a box and materials carry names only.

[Workbench](mockups/workbench.html) now includes a [fixture class editor](mockups/fixture-classes.png). Open **Classes** or **Edit class** in Properties. Changes stay with the design. Download its catalog from Export alongside the DSL.

[Workbench](spec.md#workbench-layout) is the selected MVP layout. The spec defines [selection in Properties](spec.md#selecting-objects-and-connections) and [per-item material choices](spec.md#parts-in-properties). The [fixture catalog](dsl-spec.md#catalog-classes) defines dimensions and material roles for 15 generic types. In Workbench, select a rug and change its surface between woven wool and cotton in Properties or the DSL. Choose Catalog default to reset.

[Workbench connection inspection](mockups/workbench-connections.png) opens the selected item, endpoint, route or bend in the right panel. Follow linked endpoints and routes, or choose **Start route** in a service plan to draw a connection. Inspection leaves the saved design unchanged.

The [editor spec](spec.md#views-filters-and-connections) separates saved connections from system views and visibility filters. [Package coverage tests](spec.md#package-coverage-tests) now cover assemblies, trade coordination, site evidence and stale calculations. These tests await an editor export.

The [initial editor specification](spec.md) covers visual design, proposal approval, routing, commit history and the implementation roadmap. The separate [housing document reviewer](../agents/completeness/AGENTS.md) checks saved inputs before drawings exist. Drawing work awaits a successful audit and founder review of the same revision. These are requirements, not implemented features.

[Product intent](intent.md) now calls for a complete construction package from a user-designed floor plan in the MVP. The founder must be able to use it without architectural training. Independent regeneration, professional review and builder understanding remain unverified. Full-package generation is still planned.

[Housing document](mockups/workbench.html) includes all 16 House Safari views plus the exterior preview and mechanical isometric. Draw plumbing, electrical and airflow routes, edit bend coordinates and heights, and export connections. The [sheet guide](service-views.html) separates draft views from submission requirements. The editor adds nested rooms, drag-and-drop ownership, shared selection, item schedule and JSON handoff. [Agent B’s plan](../agents/generation/AGENTS.md) defines [input and output types](../agents/generation/contract.ts). PDF and SVG generation are planned.

[Agent A’s construction package check](../agents/design/AGENTS.md#construction-package-check) now applies to design discussions and implementation. Trace each proposal to an output, the saved inputs and an independent check.

[House ERD](house-erd.svg) summarizes the [proposed model](entities.md#entity-relationship-diagram) alongside the existing Go structs and JSON example. It distinguishes item relationships from optional view filters.

[House Safari](research/entities.html#house) explores House, Rooms, Views, Items and Materials. Its coverage table maps the 105 original terms, with five added examples outside the count. The [house data model](entities.md#go-structs) includes proposed Go structs and a linked sink example. The explorer uses illustrative links and sketches, independent of the editor.

[Room naming demo](research/entities.html#room) lets users label an open floor or preview a closing partition and confirm its room use. The [editor specification](spec.md#room-and-object-catalog) covers general wall edits. The demo uses a fixed practice sketch, separate from the workspace editor.

[Monterey County requirements](requirements/index.html) maps 37 checks to package evidence, first-level plan inputs and review tests. The [library](requirements/monterey.js) supports scenario export in the guide. [Agent A](../agents/design/AGENTS.md) prepares an editable design and [Agent C](../agents/evaluation/AGENTS.md) independently reviews it. Scope is a new permanent home in the unincorporated county. Run `node docs/requirements/monterey.test.js` for applicability checks.

[Agent C report cards](research/construction-report-cards.html) compare Maryland reACT and Monterey’s 805 Filmore exhibit across 11 sections. The [construction evaluator](../.agents/skills/construction-evaluator/SKILL.md) reviews each discipline before cross-checking interfaces. Neither review establishes permit compliance or reconstruction accuracy.

[Reading a house through its systems](research/house-model.html) compares California residential drawings and tests a sink move across layout, connections and pipe paths. A possible model remains an open research question.

[Residential systems study](research/residential-systems.md) maps five disciplines in Maryland’s 88-page reACT set to shared model inputs and review decisions. Includes two California ADU examples and flags gaps in the source PDF.

[805 Filmore sheet inventory](research/filmore/sheet-inventory.md) maps all 13 architectural review exhibit pages to features, inputs and derived views. It flags the missing roof demolition sheet and conflicting site data. Use for evaluation only.

[Cypress 40 drawing set](research/cypress40/Cypress-40.pdf) includes 30 bookmarked concept sheets. The [decision register](research/cypress40/decisions.md) separates inputs, AI proposals, derived results and professional review. The site is fictional. The bathroom clearance, equipment, construction details and engineering remain unverified. Run `python3 docs/research/cypress40/build.py` with ReportLab installed to rebuild this fixed study independently of the editor.

[805 Filmore study](research/filmore/analysis.html) connects a listing, two frozen predictions and existing-condition excerpts from Monterey's 2025 architectural review. The [editable study](research/filmore/index.html) preserves Run A. Run B used a fresh agent and an anonymous brief. The runs matched 4 and 6 of 10 scored spatial checks on one house. The [home-diagrams skill](../.agents/skills/home-diagrams/SKILL.md) includes a generalized renderer for the rectangular flat-roof template. These studies are separate from the container editor.

[Minimum building model](research/minimum-building-model.md) maps 13 drawing families to template data, user decisions and professional review. Research only. The editor is unchanged.

[Room and object editing](spec.md#room-and-object-catalog) is in MVP scope. Workbench shows labeled Undo and Redo buttons in the header. The Add menu offers nine room uses and 18 object types. Room labels can share a space. [Parts in Properties](spec.md#parts-in-properties) limits initial customization to dimensions, position and material. Workbench explores future add-ons. Room labels suggest objects. Added parts appear in the sample DSL and materials list. All catalog add-ons have illustrative 3D geometry. Close-up isolates an assembly for inspection. Dimensions and mounting positions are examples only. The prototype uses existing walls and limited text editing.

The [public document study](document-scoring/public-pairs.md) scores ten original GitHub pairs pinned to exact commits. The [scorecard](document-scoring/scorecard.html) now includes separate simplicity and congruence ratings for the originals.

The [document scoring study](document-scoring/README.md) compares ten reconstructed intent, plan and spec sets across unrelated projects. The [interactive scorecard](document-scoring/scorecard.html) supports manual review. The rubric has not been validated against delivery outcomes.

The MVP now has three starting layouts. Drift, Grove and Hollow support dragging individual furniture and fixtures, selection with sample materials, and DXF export in millimetres. Use Export → Compare to inspect the original template and its local ezdxf rendering. Door swing clearance and structural adequacy require separate review.

The separate [repository map intent](repository-map/intent.md) and [open-source comparison](repository-map/research.md) are ready for review. The [CodeBoarding reconstruction](repository-map/codeboarding/intent.md) now includes a [build specification and acceptance tests](repository-map/codeboarding/spec.md). No candidate has been run or selected.

[Rego research](research/rego/README.md) covers ten jurisdictions. All 14 prototype tests passed. The [Rule Engine spec](rule-engine-spec.md) separates AI suggestions, reviewed checks and evidence. The MVP keeps five Python checks.

The [home DSL proposal](dsl-spec.md) compares three syntaxes. Option B is the working proposal pending review. No parser has been implemented.

The [Rule Engine specification](rule-engine-spec.md) is ready for review. It owns the five checks, evaluation contract, regulation extraction walkthrough and acceptance tests.

The [architecture](spec.md#how-a-home-becomes-a-set-of-documents) covers both the Home Design Engine and Rule Engine. The [interactive walkthrough](workflow.html) illustrates four edit outcomes with sample data.

The MVP now targets unincorporated Monterey County. The [five MVP checks](rule-engine-spec.md#4-active-mvp-checks) cover three geometry safeguards and two house/site comparisons. [County code and evidence](monterey-checks.md) documents the roof and foundation checks, including an unresolved residential code reference. Permit eligibility remains unverified.

The [intent](intent.md) now includes generating draft constraints from housing regulations. The [MVP specification](spec.md) is ready for design review. Review the concerns at the top, especially the unknown housing classification, provisional rules and coverage of materials and draft instructions.

Both steps remain in scope. Step 1 covers editing, 3D, checks, regulation extraction with a separate preview, and exports. Step 2 adds materials and construction guidance. Implementation has not started.

[Technical design](spec.md#5-technical-design) assigns editor responsibilities across the browser, local service and storage.

## References

- [Hollister restrictions](hollister-container-homes.md) and [earlier research](hollister-research.md) are historical references only.
- [Eraser index](eraser/README.md) covers the DSL and visual edits. [Prompt references](eraser/prompts.md) are for future AI work.
