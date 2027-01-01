# Home Design Engine

[Product intent](intent.md) now calls for a complete construction package from a user-designed floor plan in the MVP. The founder must be able to use it without architectural training. Independent regeneration, professional review and builder understanding remain unverified. Full-package generation is still planned.

[Compare three working editor layouts](mockups/editors.html) on one live design. Canvas uses a compact selection bar, Studio pairs a floor plan and cutaway, and Drafting keeps the drawing index and measurements visible.

[Compare three navigation designs](mockups/navigation.html) using the same house. Rooms hide objects, Objects focuses on one room, and Tasks filters by service connection. All three open the existing editor.

[Housing document](mockups/document.html) includes all 16 House Safari views plus the exterior preview and mechanical isometric. Draw plumbing, electrical and airflow routes, edit bend coordinates and heights, and export connections. The [sheet guide](service-views.html) separates draft views from submission requirements. The editor adds nested rooms, drag-and-drop ownership, shared selection, item schedule and JSON handoff. [Agent B’s plan](../agents/generation/AGENTS.md) defines [input and output types](../agents/generation/contract.ts). PDF and SVG generation are planned.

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

[City diagram](mockups/city.html) maps 16 proposed permit sheets to user inputs, inherited data, calculations and professional review. Six editable views share a sample home. The data dictionary describes the broader model. JSON export includes only the mockup data. No permit sheets are generated.

[Minimum building model](research/minimum-building-model.md) maps 13 drawing families to template data, user decisions and professional review. Research only. The editor is unchanged.

[Cypress 40 concept package](mockups/package.html) links a sample window and deck choice to drawings, an opening schedule and illustrative costs. Print includes all four views. This standalone study leaves structural design and site review open.

[Properties comparison](mockups/properties.html) shows two standalone faucet configuration panels. Both use Delta reference dimensions and support initial setup and later edits. Changes stay in the page until refresh. The main editor is unchanged.

[Room and object editing](spec.md#room-and-object-catalog) is in MVP scope. All three mockups show labeled Undo and Redo buttons in the header. The mockups’ Add menu offers nine room uses and 18 object types. Room labels can share a space. [Parts in Properties](spec.md#parts-in-properties) covers included parts, add-ons and review prompts for each catalog object. Room labels suggest objects. Added parts appear in the sample DSL and materials list. All catalog add-ons have illustrative 3D geometry. Close-up isolates an assembly for inspection. Dimensions and mounting positions are examples only. The prototype uses existing walls and limited text editing.

The [public document study](document-scoring/public-pairs.md) scores ten original GitHub pairs pinned to exact commits. The [scorecard](document-scoring/scorecard.html) now includes separate simplicity and congruence ratings for the originals.

The [document scoring study](document-scoring/README.md) compares ten reconstructed intent, plan and spec sets across unrelated projects. The [interactive scorecard](document-scoring/scorecard.html) supports manual review. The rubric has not been validated against delivery outcomes.

The MVP now has three starting layouts. Drift, Grove and Hollow support dragging individual furniture and fixtures, selection with sample materials, and DXF export in millimetres. Use Export → Compare to inspect the original template and its local ezdxf rendering. Door swing clearance and structural adequacy require separate review.

Three local HTML mockups compare [visual editing](mockups/studio.html), [DSL editing](mockups/code.html) and [plan with 3D review](mockups/review.html). Open any file in a desktop browser with the shared CSS and JavaScript alongside it. The mockups use sample layouts, limited DSL editing, browser storage and hardcoded geometry checks. Roof and foundation findings stay unresolved. No backend or policy runtime is connected.

The separate [repository map intent](repository-map/intent.md) and [open-source comparison](repository-map/research.md) are ready for review. The [CodeBoarding reconstruction](repository-map/codeboarding/intent.md) now includes a [build specification and acceptance tests](repository-map/codeboarding/spec.md). No candidate has been run or selected.

[Rego research](research/rego/README.md) covers ten jurisdictions. All 14 prototype tests passed. The [Rule Engine spec](rule-engine-spec.md) separates AI suggestions, reviewed checks and evidence. The MVP keeps five Python checks.

The [home DSL proposal](dsl-spec.md) compares three syntaxes. Option B is the working proposal pending review. No parser has been implemented.

The [Rule Engine specification](rule-engine-spec.md) is ready for review. It owns the five checks, evaluation contract, regulation extraction walkthrough and acceptance tests.

The [architecture](spec.md#how-a-home-becomes-a-set-of-documents) covers both the Home Design Engine and Rule Engine. The [interactive walkthrough](workflow.html) illustrates four edit outcomes with sample data.

The MVP now targets unincorporated Monterey County. The [five MVP checks](rule-engine-spec.md#4-active-mvp-checks) cover three geometry safeguards and two house/site comparisons. [County code and evidence](monterey-checks.md) documents the roof and foundation checks, including an unresolved residential code reference. Permit eligibility remains unverified.

The [intent](intent.md) now includes generating draft constraints from housing regulations. The [MVP specification](spec.md) is ready for design review. Review the concerns at the top, especially the unknown housing classification, provisional rules and coverage of materials and draft instructions.

Both steps remain in scope. Step 1 covers editing, 3D, checks, regulation extraction with a separate preview, and exports. Step 2 adds materials and construction guidance. Implementation has not started.

[Technical design](spec.md#5-technical-design) traces a window move and a regulation preview. The local parser is proposed. AI extraction remains undecided.

## References

- [Hollister restrictions](hollister-container-homes.md) and [earlier research](hollister-research.md) are historical references only.
- [Eraser index](eraser/README.md) covers the DSL and visual edits. [Prompt references](eraser/prompts.md) are for future AI work.
