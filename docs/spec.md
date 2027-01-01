# Home Design Engine — initial editor specification

**Deliver an editor that lets the founder design a home without architectural training and save enough information to produce its construction package later.** The exit test is a review of the saved document by the [completeness reviewer](../agents/completeness/AGENTS.md) and the founder. Drawing generation starts after that review.

[Product intent](intent.md) defines the full product. This specification covers the initial editor only. It does not prescribe an agent pipeline.

## Scope and boundaries

Start with an empty 40-foot shipping container in unincorporated Monterey County, California. No parcel or template is required. Record the actual shell dimensions, condition and source when known. Label nominal dimensions as assumptions. Do not infer the housing classification or governing code path from the container.

| In the initial editor | Later |
| --- | --- |
| User-designed floor plan, assisted design proposals, live 2D and 3D views | AI creation of a whole floor plan from a brief |
| Generic components, materials, editable service routes, engineering inputs and evidence | Manufacturer catalog and individual part customization |
| Saved housing document, editable DSL, validation results and independent input audit | On-demand combined and discipline PDFs, sheet production, illustrated instructions and evaluation of generated drawings |

The eventual package must be possible from the saved data. Preserve the inputs for later outputs even where the editor does not render them. CAD exports, dual-unit display, cost optimization, permit submission and construction authorization are outside this milestone.

## Designing the home

### Room and object catalog

1. Open a saved house, copy it or create an empty shell. Show a dimensioned plan and the available interior space.
2. Draw, move or remove partitions directly, or place and resize rooms to propose their walls. Both methods edit the same geometry. Preview shared boundaries once. When a wall closes a space, highlight it and confirm its use. Removing a divider retains room uses. Open areas may have multiple uses without double-counting floor area.
3. Place and edit openings, change the roof and add decks. Keep enclosed living space within the shell. Exterior attachments may extend beyond it. Show the proposed effect on supports, drainage and penetrations.
4. Add furniture, appliances, fixtures and fittings from a generic catalog. On adding a bathroom, propose a toilet, sink, shower, ventilation, lighting, finishes and connected services together. The user may replace, move or reject any suggestion.
5. When a proposal cannot fit, identify the conflicting dimensions and preview feasible rearrangements. If none is known, explain which constraints remain in conflict. Never enlarge the living envelope silently.

### Workbench layout

Use [Workbench](mockups/workbench.html) as the MVP layout. The [plan](mockups/workbench.png) and [connection inspector](mockups/workbench-connections.png) illustrate the same workspace. New designs start empty as specified above.

- **Header.** Keep the design name, save state, library, Browse, Classes, DSL, checks, undo, redo, export and save available across views.
- **Canvas.** Give the dimensioned floor plan most of the workspace. Put the drawing selector, Plan, 3D, Systems, Compare and Add item above it. Keep room shortcuts, editing tools and zoom controls along the bottom. Systems and Compare open within Workbench.
- **Right panel.** Open Properties by default. DSL and Review share this space. Show one selection at a time. Selecting a target reopens Properties and replaces the previous details. Preserve pending edits or ask the user to apply or discard them before switching.
- **Footer.** Show the jurisdiction, shell and draft or assumption status.

### Navigation and live views

Browse opens the room and system navigation on demand. Kitchen → Sink, Plumbing → Water supply → Sink and selecting the sink in 2D or 3D all resolve to the same Item ID. Highlight the selection wherever visible. Keep it when changing views. If a filter hides it, identify the hidden selection in Properties and offer to reveal it.

Support selecting, moving and editing objects in both views. In 3D, hide or cut through walls, floors and ceilings to inspect concealed services. Visibility, camera and selection never remove design data. Provide labeled controls, keyboard access and numeric alternatives to dragging. Follow the [visual guide](BRAND.md).

### Selecting objects and connections

Inspection is the default. A click or keyboard activation opens the target in Properties without starting a route, changing the design or creating a commit. Use the same behavior for drawing marks, lists and links in the panel. Give small markers a larger hit area while keeping adjacent targets distinguishable.

| Selection | Right-hand Properties panel |
| --- | --- |
| Room or room label | Show the room use, parent, boundaries and contents. Selecting a listed item opens its properties. |
| Object, wall or opening | Show its name, ID, position, applicable dimensions, room, physical host, materials and connections. Offer edits relevant to that object. |
| Letter or endpoint circle | Expand the abbreviation to the full fixture, device or junction name and ID. Show its location and all incoming and outgoing connections, grouped by service with direction and linked endpoints. |
| Route line or connection row | Show the service, source and destination, ports, ordered bends and elevations with units. Link both endpoints and expose missing information. Offer **Edit route** for physical paths. |
| Small bend circle | Open the owning route, highlight the corresponding bend in the drawing and point list, and show its east, north and height coordinates. Selecting a point in the list highlights it on the drawing. |

For example, select **Ct** to inspect the cold-water tee. Follow the outgoing sink connection, inspect its bend, then select the destination to open the kitchen sink. Selecting the sink directly yields the same properties.

Choose **Start route** on a compatible endpoint to enter drawing mode. Show the active service and source, highlight compatible destinations and let the user add bends. Choosing a destination completes the sketch. Cancel discards the sketch and returns to inspection without changing existing connections.

### Parts in properties

Expose dimensions, position and material for each generic component. Show related assemblies and connections in context. Derive underlying parts and attachment details from versioned definitions where possible. Record unresolved specifications explicitly. Individual faucet, fitting and fastener configuration can wait. Manual route editing remains available.

**Rug example.** Select the rug in the plan or through Browse → Living → Rug. Under **Properties → Materials**, show the current choice for each material role and whether it comes from the catalog or an override. A rug might default to woven wool. Choosing another material changes only that rug. Reset restores the pinned catalog default.

Define [catalog classes](dsl-spec.md#catalog-classes) in the pinned catalog. The [catalog type](entities.md#type-and-instance) defines dimensions, material roles and defaults. A home selects the class with `part=Rug` and can override a role with `material.surface=Cotton`. The placed Item references a [Material](entities.md#materials) by ID for each overridden role. The Material holds the reusable specification, including fiber composition when known. Do not infer a fiber percentage from the name. Preserve the choice in the saved plan, DSL and materials list.

### Editing fixture classes

Open **Classes** in the header to browse fixture definitions and placement counts. **Edit class** in Properties opens the selected fixture’s definition. Show the editable catalog line, available material IDs, resolved defaults and affected items before applying. Preserve drafts when switching classes. Cancel discards the batch.

Use **New material** to register a unique catalog ID and display name. A name alone supplies no verified performance data. Use the ID in an existing class’s material choices or select it when creating a class.

Use **New class** to give a generic fixture a unique ID, positive width, depth and height in whole millimetres and a surface material. Allow a material created in the same batch. Preview the generated class definition and let the designer edit its roles and choices. Reject duplicate IDs, reserved item types and unresolved material references before applying.

After applying, **Add item → Custom classes** places an instance with its own ID. Use a rectangular footprint and a box in 3D. Record the class reference, dimensions and material assignments in the design and its linked catalog. Do not infer service connections, assembly details or verified specifications from a class name.

Apply validated edits as one undoable change to a new catalog revision scoped to the current design. New placements use the revised dimensions. Preserve existing sizes and explicit material overrides. Update inherited materials in Properties, schedules and takeoffs. If a change would invalidate an override, identify the affected item and block the batch. Save the exact catalog with the design and offer it alongside the DSL in Export.

### Proposals and approval

The working design is the last applied state plus the user's direct edits. Show pending automatic changes separately. Never apply a proposed design decision without approval.

- Present distinct feasible alternatives when available. Compare layout, affected items, routes, materials, tradeoffs, assumptions and unresolved checks. Explain why an option is unavailable.
- Let the user approve the batch or inspect, modify and reject individual changes. Recompute dependent proposals after a partial rejection. Show the revised batch before applying it. Cancel leaves the underlying design unchanged.
- Preserve explicit overrides until the user changes or releases them. If an override conflicts with a new proposal, show the conflict and alternatives. Revalidate against the current revision before applying a batch. Reject stale approvals.
- AI may propose solutions. Use reproducible calculations and reviewed rules to check them. Save the accepted values, methods, versions and inputs. Flag missing methods, failed checks or required professional evidence. Never depend on rerunning a prompt to recover an accepted design.
- Automatic corrections may refresh derived displays or recalculate results. Any correction that changes the design returns to preview. Stop and report unresolved errors if a retry makes no progress.

### Views, filters and connections

| Concept | What it controls | Example |
| --- | --- | --- |
| Connection | A directed relationship stored once on the source Item. Its system identifies the service. | A sink outlet drains to a fitting. A switch controls a light. |
| View | How to represent selected house data, including projection, symbols, annotations and scale | A plumbing isometric, electrical circuit diagram or mechanical distribution plan |
| Filter | Which items, connections and annotations appear within a view | Show cold water only, hide dimensions or isolate the kitchen |

Provide dedicated plumbing, electrical and mechanical views. Each can show the same equipment in a different way. Selecting a device in a diagram opens the same Item as selecting it on the plan. Moving a diagram label changes only its presentation. Moving the actual device updates all dependent views through the shared design.

Filter by level, room, item, system, service and annotation type. When following a service beyond a room, show connected items in context or mark where the visible path continues. A clipped line must remain distinguishable from a disconnected endpoint. Store saved filters on View. Temporary visibility changes do not create design commits.

Overlay multiple systems in a common plan or 3D view to inspect crossings, clearances and penetrations. Use physical coordinates for coordination. A schematic layout has no physical scale. Neither filters nor view membership create connections, change quantities, suppress validation or limit the exported house. Required package views use their saved definitions, independent of the active screen.

### Service routing

Propose initial paths between intended endpoints for plumbing, electrical and mechanical services. Let users draw a route from scratch, move bends, set elevations, change endpoints and edit branches. Show competing paths when available. A crossing creates no connection unless an explicit junction exists.

Store the relationship, system, source port, target Item ID and target port on the source Item. Derive incoming links. For physical routes, reference an ordered sequence of segment Items with XYZ coordinates, level, units, size, material and calculation references. Reuse shared segments and represent fittings and junctions explicitly. Check port compatibility, continuity and direction. Distinguish a logical link that needs no physical path from one whose path is missing. Neither implies a measurable length.

Moving a sink preserves its ID and service intent. Move its ports with it, flag the old routes as stale and preview replacements. Preserve manual routing choices or show where they conflict. Do not reuse outdated quantities or report a disconnected fixture as complete.

## Saved housing document

### How a home becomes a set of documents

Every future output must be traceable to one saved revision. Use the five [house model](entities.md) concepts. Store a decision once, reference it wherever needed and distinguish facts, assumptions, user overrides and derived values.

| Concept | Information the editor must preserve |
| --- | --- |
| House | Identity, revision, project scope, units, axes, datum, levels, shell, site, rule and catalog versions, source documents, calculation basis and review evidence |
| Room | Stable ID, use, label position, immediate parent and relationship to physical boundaries |
| Item | Stable ID, type and instance choices, placement, host, room, materials, assemblies, connections, route geometry and overrides |
| Material | Stable ID, specification, properties, units and versioned source |
| View | Scope, projection, orientation, cut position and direction, scale where relevant and visibility settings needed to reproduce the view |

Keep room ownership independent of physical hosting. Reject duplicate IDs, ownership cycles and dangling references. Unknown endpoints must be explicit. Store references with resolvable versions and source locations. Record units for measurements and preserve precision across display changes. A changed resource creates a proposed update, never a silent change to history.

### Package input coverage

Save the intended outputs and review stage on House. Start from [all product outputs](intent.md#required-outputs). For the reference jurisdiction account for every [Monterey inventory entry](requirements/monterey.js), including conditional and deferred work. Record the inventory version, requirement ID, trigger answers, evidence, affected outputs and reviewer. Keep unknown triggers open. Require an evidenced reason for exclusions. A local filing exception cannot remove a product deliverable.

For each required fact, store its value and units, a precise location in a versioned resource, or a reproducible derivation with method, version and input references. Resolve links to the relevant items, views and revision. A file name alone is insufficient. Let the user attach evidence, inspect assumptions and correct gaps from the affected room, item or house. Group explanations by commit.

| Output and inventory IDs | What the saved document must supply or derive |
| --- | --- |
| Project and cover (G02, G03, G08) | Identity, site and preparer references, use, occupancy, construction type, area basis, classification, effective dates, code editions, amendments, exceptions, deferred work, inspections and responsible parties. Record reviewed absences. |
| Presentation and filing (G01, G04, G05, G06, G07) | Preserve issue defaults, scales, revision and address status. Identify later valuation, address assignment, applicant paperwork, signatures and delivery tasks separately. Filing is outside the editor. |
| Site plan (C01, C02, C03, C04) | Survey boundary, north, datum, easements, access, roads, existing and proposed structures, setbacks, area and coverage rules, grade, drainage, flood context and civil scope including excavation, erosion control and shoring. |
| Utilities and site conditions (C05, C06, C07, C08, C09, C10, L01, L02) | Service endpoints, wastewater arrangement, availability evidence, provider and district, fixture changes, road crossings, pool scope, vegetation inventory or surveyed absence. Resolve planting and irrigation triggers. Separate physical decisions from later forms. |
| Plans, elevations, sections and schedules (A01, A02, A03) | Finished faces, room uses, dimensions, levels, openings, finishes, all four exterior faces with grade and roof, section cuts and directions, linked detail references and schedule IDs. |
| Access, safety and specifications (A04, A05, A06) | Stair and landing geometry, guards and handrails when present. Locate sleeping areas, exits, alarms and applicable fire measures. Link performance assumptions to evidence. Flag any unresolved dependency on a specific product. |
| Ground and supports (S01, S02) | Distinguish assumed ground conditions, parcel evidence and documented exception decisions. Tie each support to a datum, reaction, footing, anchor, detail and calculation. |
| Structure and roof (S03, S04, S05, S06) | Shell survey, members, decks, openings, service cuts, reinforcement decisions, roof slopes, drainage, bearing, assemblies, equipment loads and connections. Trace loads through members to supports. Link methods, inputs and results to affected geometry. Record factory classification and factory versus site work where applicable. |
| Plumbing (P01) | Trace each fixture through applicable hot and cold supply, waste and vent branches to identified endpoints. Preserve elevations, slopes, sizes, demands, fitting locations and sizing evidence. |
| Mechanical (M01) | Connect equipment to served zones, design demands, capacity, airflow, distribution paths or ductless basis, terminals, exterior terminations and electrical loads. |
| Electrical (E01) | Trace devices, lights and equipment through circuits and panels to supply. Preserve loads, ratings, protection, sizing basis and physical wiring separately from control relationships. |
| Coordination (T01) | Record trade view scope. Match equipment across schedules, circuits and service paths. Link each penetration to its host, opening, structural review and applicable assembly detail. |
| Energy (EN01) | Match climate, orientation, conditioned area, envelope layers, openings and equipment to the exact calculation inputs, results, report version and applicable forms. |
| Materials, details and future illustrated instructions | Derive quantities and installation dependencies from the assemblies below. Preserve geometry and sequence for later illustrations. |
| Validation report | Retain check and rule versions, scope, evidence, affected items and outputs, assumptions, missing facts and responsible reviewer. Distinguish satisfied, conflicting, unresolved, unchecked and excluded with reason. |

### Construction assemblies

A catalog definition or a versioned detail referenced by an Item supplies its parts and interfaces. For walls, floors and roofs preserve ordered layers, thicknesses, material roles and extents. For each junction preserve how parts meet, how they attach, and which operations depend on others. Tie detail geometry to host dimensions. Show the assembly as one selection with details available on demand.

Derive quantities using explicit units, counting rules and opening deductions. Count a shared segment or assembly part once regardless of view count. An unknown length stays unknown. For a window, the same opening drives the shell cut, reinforcement decision, attachment detail, finish deductions, glazing area and installation sequence. Missing attachment information blocks the affected detail, quantities and future instruction steps.

### Changes and evidence

When an input changes, follow its dependencies through assemblies, connections, calculations, validation results and outputs. Recompute reproducible values. Mark affected external evidence and approvals stale until their applicability is confirmed. Preserve unaffected decisions. Present design changes for approval even when a calculation suggests them.

- **Generic design.** Label assumed conditions and state which site-specific outputs remain provisional. Allow a draft with gaps.
- **Parcel added.** Preserve the generic revision and layout. Map the house to the survey and compare assumptions with evidence. Reopen affected foundation, drainage, access, utility and energy decisions.
- **Site evidence verified.** Require applicable evidence to match the parcel, design and review scope. Unanswered triggers, unverified assumptions and missing decisions cannot pass a site-specific audit. Professional approval remains separate.

### Design language

Provide a full editable text representation alongside visual editing. Use the [DSL proposal](dsl-spec.md) as a syntax reference. Both paths edit the same document. Export and reopen the DSL with identified resources without losing IDs, evidence, overrides or relationships. Report missing dependencies explicitly.

Parse text changes before applying them. Show line-specific errors and keep the last valid design intact. Preserve the invalid draft for correction. Prevent visual edits from silently overwriting pending text. A design file cannot mark itself approved or disable checks.

## Validation

### Active MVP checks

Separate editor integrity from regulatory review. Reject malformed geometry, invalid hosts, out-of-bounds interior fixtures and overlapping cutouts on the same face. Use the [geometry checks](rule-engine-spec.md#house-geometry) MC02–04. Explain how to fix rejected edits without changing the last valid model.

Allow representable regulatory violations during design and saving. Show conflicts, missing evidence and professional review needs separately for the house, site and their compatibility. Start with [foundation and roof checks](monterey-checks.md) MC07–08. A missing parcel, unresolved code path or unverified assembly stays unresolved. Passing these checks alone cannot establish package completeness.

### Generate draft constraints from regulations

Import a text PDF or pasted passage. Show each proposed constraint beside its source location, conditions, units and exceptions. Preview findings separately. Only reviewed rules may affect active results. Record the rule version and review evidence. A user override cannot waive a regulation. Known violations block final completion, never draft saving.

## Commit history

- Batch ordinary edits in a working copy. Undo and redo within the batch. Manual Save commits the batch. Selection changes, previews, rejected edits and individual drags do not create commits.
- Each approved AI edit creates one commit for the accepted batch. If manual edits are pending, ask the user to save them first or cancel the AI edit. Never discard or silently include unrelated edits. Failed edits create no commit.
- Store a decision summary at the commit level with the affected rooms, systems, assumptions and future outputs. Show what changed and why in context. Avoid requiring an explanation on every object.
- Compare any two commits visually, highlighting additions, removals and moves alongside changed properties and downstream effects. Restore by creating a new commit from the selected state after confirmation. Protect pending edits and retain intervening history.
- Reopen after restart. Copies retain their starting design and references but subsequent edits are independent.

<a id="5-technical-design"></a>

## Technical design

### Editor architecture

Follow the [project stack](TECH_STACK.md). Run locally in a desktop browser. Internet access is acceptable throughout. Surface network failures without losing edits or applying partial proposals.

| Layer | Responsibility |
| --- | --- |
| React and TypeScript | Shared selection, 2D and 3D editing, text drafts, proposal comparisons, validation display and history |
| Local FastAPI application | Resolve references, parse and serialize the document, apply edits, compute dependencies, check proposals and produce revision summaries |
| SQLite via SQLAlchemy Core | Persist houses, applied working state, immutable commits and versioned resource references. Commit the approved state and history entry atomically |

<a id="54-implementation-reference"></a>

### Implementation reference

Use the local JSON API for opening, copying, previewing, applying, saving, comparing, restoring and exporting designs. Each mutation identifies its base state. Return the updated document and affected checks or an actionable error. If another edit advanced the base, preserve the pending changes and require a fresh preview. Loading a commit must never require the current catalog or a live AI response.

## Test the first-level housing plan for completeness

Give the [independent reviewer](../agents/completeness/AGENTS.md) a saved revision and only the resources it identifies as design evidence. The reviewer uses the package requirements independently to check coverage. No generated drawings, editor session or prior chat are needed.

1. Trace every output to saved facts, versioned evidence or reproducible calculations. Identify each omission, unsupported assumption or contradiction and its consequences.
2. As a negative test, remove the sink drain route from a copy. The audit must identify the missing route, affected plumbing drawing and unreliable quantity. Restore the route and verify that unrelated gaps remain open.
3. The founder opens the same revision, inspects the design, decisions and audit, and accepts it or requests revisions. Record the decision against that revision. Repeat the audit after design changes.

**Ready for drawing work** requires a complete audit for the agreed reference scope and the founder’s explicit acceptance of that same revision. List unresolved site-specific inputs separately for a generic example. Missing design decisions within scope block readiness. A generic review cannot establish site readiness. Neither review grants professional approval.

### Package coverage tests

Run these checks on a reopened export with its pinned resources. Derive expected outputs independently from the product scope and inventory. Compare facts and relationships without rendering final sheets. Each failure must identify the missing input, affected documents, who can resolve it and how to retest.

| Change or challenge | Expected evidence |
| --- | --- |
| Remove a required section from the saved view list and leave a conditional trigger unanswered | The reviewer catches both omissions even if the document claims completeness. Deferred filing tasks remain separate. |
| Change a window width and supply an older calculation | Reconstruct plan dimensions, all elevations and the affected section from one opening. Recheck the host, reinforcement, energy inputs, finish deductions and schedule. Reject stale calculation evidence. |
| Remove the window attachment definition | Identify the missing detail, affected parts and blocked installation step. Restoring it recovers the sequence and quantities without manual edits. |
| Replace generic grade and utility endpoints with surveyed data | Recalculate setbacks and coverage, trace access and drainage, reopen affected supports and service routes. Missing survey or soil evidence prevents site readiness. |
| Remove a support reference or change a roof load | Detect the broken load path or stale reaction and identify the affected member, foundation, anchor and calculation. |
| Add stairs or change a sleeping area | Recheck applicable access details, exits, alarm locations and safety evidence. An unsupported exclusion stays open. |
| Hide drainage, isolate cold water and overlay electrical and mechanical routes | The sink retains all connections. Hidden failures remain in the report. A crossing creates no junction. Shared segments count once. Export retains the full networks. |
| Disconnect a branch, omit a vent endpoint or leave an unknown elevation | Identify the affected service and drawing. No inferred connection or zero-length substitution is allowed. |
| Change mechanical equipment capacity or electrical demand | Recheck served zones, airflow, equipment schedule, circuit, panel load and energy inputs. A switch link alone yields no cable quantity. |
| Remove a reviewed rule source and reopen the export | Rebuild the report with an unresolved evidence finding. Unchecked items cannot become passes. Restore the source and confirm unrelated gaps persist. |

## Editor acceptance tests

| Exercise | Observable result |
| --- | --- |
| Start with an empty shell and design a bathroom using only visual controls | Both wall-first and room-first editing work. Proposed fixtures, finishes and services appear before approval. An undersized layout produces alternatives or an explanation |
| Add an opening, roof change and deck, then try extending a living room outside | Exterior changes are possible. The living extension is rejected with a clear boundary |
| Find the sink through room, system, 2D and 3D navigation | All paths select the same ID. Reveal concealed routes and edit a bend without duplicating the item |
| Select a room, window and sink in turn with Properties initially collapsed | The right panel reopens, identifies each selection and replaces the previous fields. No design commit is created. |
| Follow a tee marker to a route, bend and destination, then start and cancel a new route | The panel and drawing agree at every step. Reopening the saved plan preserves the same endpoints, route geometry and quantities. |
| Place two rugs, override one material and reopen the exported design | Only the selected rug changes in Properties and the materials list. Reset restores the catalog choice without editing the shared Material. |
| Create Black walnut and a SideTable class together, apply and place two tables | Both instances share the class and resolve the same surface material. The material takeoff counts two tables. Reopening preserves both IDs and the exported catalog resolves the DSL references. |
| Edit the Rug class with one inherited surface and one explicit choice | Preview identifies only the inheriting rug. Apply, undo, redo and reopen preserve the correct choices. A newly placed rug uses the revised dimensions. Removing an explicitly used choice is rejected. |
| Move the sink, reject one route and approve the revised proposal | Preview preserves the original, rejected choices stay out, dependencies refresh and no stale quantity appears current |
| Export, reopen and compare the DSL, then introduce invalid text | Geometry, relationships and evidence round-trip. Invalid text leaves the valid model untouched |
| Add a parcel and preview an unreviewed regulation | Site-dependent findings refresh. Draft rules leave active validation unchanged. Violations remain savable and visible |
| Save several edits, accept an AI batch, restart, compare, restore and edit a copy | Two initial commits appear with summaries. Restore preserves history. Editing the copy leaves the original unchanged |
| Run the document review and founder walkthrough | Both decisions identify the exact revision. Missing inputs and later changes cannot inherit a passing result |

## Implementation roadmap

1. **Document and history.** Persist the empty shell, stable identities, references and working edits. Demonstrate save, reload, copy, compare, restore and DSL round-trip.
2. **Visual design.** Build room and wall editing, openings, roof, decks and catalog placement. Prove a beginner can complete the floor plan and navigate it in 2D and 3D.
3. **Assisted design.** Add room proposals, alternatives, approval, manual service routing and deterministic checks. Exercise the sink move across all views and history.
4. **Evidence and review.** Complete the package input coverage, site adaptation and regulation preview. Run the independent audit and founder review. Resolve gaps in the editor or reference document before starting drawing generation.
