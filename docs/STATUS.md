# Home Design Engine

## Phase 1 complete — local Workbench

- Run `npm ci` and `uv sync` from the repository root. Start with `npm run dev` and open [Workbench](http://127.0.0.1:5180). FastAPI listens on port 8010.
- Open Drift / 01 for a furnished example or create an empty shell from Library. Select a window, choose **Edit in DSL**, change its width, apply and save with a summary. Use History to compare or restore. Export the [revision bundle](dsl-spec.md#phase-1-revision-bundle) to reopen independently.
- SQLite stores applied edits, undo and redo, pinned resources and commits in `houseform.db`. Set `HOUSEFORM_DB` to use another path. Unapplied drafts live in the browser tab. Stop the server before `npm run seed`, which moves the existing database to a timestamped backup and creates a fresh sample.
- `npm run build` passed. `npm test` passed 14 backend, 2 frontend and 2 Playwright tests using isolated databases and installed Chrome. Covered restart, import without defaults, failed writes, stale tabs, comparison and restoring a copy without changing the original.
- Compared with the mockup at 1440 × 900. The measured plan, room shortcuts and right panel follow Workbench. Properties links to the DSL for edits. History adds saved revision comparison. Visual editing, class management, 3D and service routing await later phases. Sample dimensions are assumptions. The saved window position and size support future opening schedules. Structural suitability remains unverified.

The [optional plan addendum](plan.md#addendum--nice-to-have) proposes Eraser DSL syntax for hand edits. The current editor still uses the Phase 1 syntax.

## Prototype and specification notes

[Workbench](mockups/workbench.html) is the only editor mockup. Open it locally to [edit the plan](mockups/workbench.png), overlay services in Systems or preview a window change in Compare.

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
