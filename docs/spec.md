# Home Design Engine — MVP specification

## Concerns and proposed decisions

| Concern | Decision for this draft |
| --- | --- |
| Housing classification is unknown. A city housing project may differ from a backyard ADU. | Start with a standalone dwelling concept in unincorporated Monterey County. Record legal classification as unknown. Never infer ADU status or tiny-house exceptions from size. |
| Reference images lack verified measurements and engineering details. | Create original layouts. Record assumed dimensions in a shared template catalog. Flag unverified openings, structural work and site conditions for review. |
| Professional review comes after the MVP. | Test the mechanics of each check with controlled examples. Keep unverified regulatory results visibly provisional. Never report a design as approved, safe to build or permit-ready. |
| A regulation may depend on an exception or a definition elsewhere in the document. | Generate traceable draft constraints. Flag unresolved context and keep previews separate from active checks. |
| Drawings, quantities and instructions can drift apart. | Generate every output from one accepted revision. Reject stale results. Test one edit through both editors and all outputs before expanding coverage. |
| A full procurement list and field manual would require engineering and supplier data we lack. | Step 2 covers modeled components and draft work sequences. Make omissions explicit and leave unknown quantities unpriced and unestimated. Confirm this level of detail during design review. |

This draft follows the [product intent](intent.md). The interaction, architecture and palette choices below are proposals. Both delivery steps are required for MVP completion.

## How a home becomes a set of documents

### Test the first-level housing plan for completeness

1. List the required sheets and supporting documents for the chosen scope. For each, trace every project-specific input to the saved plan, a versioned reference it resolves or a reproducible calculation. Include accepted AI proposals and professional decisions.
2. Regenerate from that revision in a clean session with only the referenced resources and general drawing tools. Withhold prior outputs, project-specific drawing scripts and conversation history. Compare design content, quantities and dependencies across views. Graphic styling may differ.
3. Change a shared item once, such as a sink location. Confirm that affected views update, fixture counts remain consistent and decisions relying on the old position reopen for review.
4. Remove a required input, such as the selected wastewater route. The affected outputs must identify the missing information. Allow a clearly marked partial draft and prevent a completeness claim until the gap is resolved.

Apply this test to the MVP outputs first. Repeat for the full construction package as its scope expands.

[Try four example edits in the interactive diagram](workflow.html)

```mermaid
flowchart TD
    A[Home file · DSL or visual edits] --> D[Home Design Engine]
    B[Materials and parts catalog] --> D
    C[Optional site data] --> D
    E[County and state code] --> F[Translate applicable provisions]
    F --> P[Active policy]
    L[Design constraints] --> P
    D --> M[Proposed home model]
    M --> R[Rule Engine]
    P --> R
    R -->|Impossible edit| X[Explain conflict and keep previous home]
    R -->|Allowed edit| H[Home model with check results]
    H --> V[2D plan and 3D view]
    H --> W[Validation report]
    H --> Q[Bill of materials]
    H --> T[Draft construction instructions]
```

**The Home Design Engine builds the model.** It resolves the selected parts and materials, dimensions, locations and any site references. The same home file can be edited visually or as text.

**The [Rule Engine](rule-engine-spec.md) checks the model.** A policy is the set of checks to run. The MVP team translates selected code provisions into hardcoded checks and adds the editor’s geometry limits. A document uploaded in the app produces proposed rules for preview only. The same evaluator can compare a draft rule with the home without activating it.

**The generators use the checked home.** The [Rule Engine](rule-engine-spec.md) returns an edit decision and results for the proposed model. The Home Design Engine pairs the accepted model with those results. A rejected edit leaves the previous model and outputs intact. A warning or missing evidence stays attached to the accepted design. The materials list identifies items to order. Placing orders is outside the MVP.

## 1. User and workflow

The first user is the founder, who has no architectural training. A beginner must be able to finish the workflow visually. The text editor gives experienced users the same design controls. Architects, engineers and builders are later reviewers.

1. Start locally in a desktop browser. Choose a template or resume a saved design. A parcel is optional.
2. Name the working copy. Arrange the interior in the dimensioned plan or edit its text. Inspect the same home in 3D.
3. Optionally open Regulations to extract and preview draft constraints. Select a finding to locate the issue and understand what to change or what information is missing.
4. Save a variation. Export the plan and validation report as draft PDFs or save the editable design language file.
5. In step 2, inspect the material quantities and draft construction sequence for that same variation.

## 2. Step 1 — Design and validation

### Library and templates

Provide three editable starting layouts within one nominal 40-foot high-cube container, without a loft. Use the [Bob’s Containers comparison](https://bobscontainers.com/floorplan-comparison/) as visual reference. Vary room order, furniture and sleeping arrangements. The mockups propose Drift (queen bed and breakfast bar), Grove (west bathroom and crosswise bed) and Hollow (twin beds and central kitchen). Do not depend on vendor images at runtime.

Each template has a stable ID, version, original name, plan thumbnail, room labels, kitchen, bathroom and sleeping area. Generate previews from actual geometry. Store shell dimensions, interior build-up and catalog assumptions once. Show finished dimensions after lining. Each template must open without geometry errors. Regulatory unknowns may remain.

The library separates templates from saved designs. Opening a template creates an independent working copy. Each saved card shows name, preview and last edit time. Support save, reopen and duplicate. Assign a new ID on duplication. Never overwrite a template or another design with the same name. Show unsaved changes and offer Save, Discard or Cancel before leaving.

### Editing workspace

| Area | Behavior |
| --- | --- |
| Header | Return to library, name the design, see save state, undo or redo, change units, save, duplicate and export. |
| Main canvas | Open in plan view with dimensions, room names, door swings and a scale indicator. Pan, zoom and fit to view. Toggle to a roofless 3D view with orbit, zoom and reset. |
| Editor pane | Select an object for labeled dimensions and placement fields. Open the full DSL editor beside the plan. Highlight the selected object and corresponding text together. |
| Review pane | Keep issue counts visible. Expand a finding for evidence and a suggested correction. Step 2 adds Materials and Instructions tabs. |

An optional Site panel accepts lot boundaries, home placement, zoning and housing classification. Start with blank values. Users can add, correct or clear them at any time.

Keep the plan usable when a pane closes. Provide keyboard access, visible focus and numeric alternatives to drag operations. Include units beside fields. Pair every status color with a label and symbol. Preserve view position when editing.

### Design operations

- Keep the exterior shell fixed. Move interior partitions along the floor grid or by exact offsets. Show the effect on adjacent room dimensions.
- Add, move, resize and remove catalog doors and windows on compatible walls. Move fixtures such as sinks, toilets and showers. Show their footprints. Select a placed item in the plan to inspect its dimensions, position and assigned materials. Enable direct dragging for movable furniture and fixtures, with visible placement feedback and constrained movement for hosted objects. A hosted opening follows its wall. Reject a move that would strand it.
- Position openings by offset from the wall’s defined start, width, height and sill elevation. Distinguish physical opening size from product-specific clear opening data. Never infer structural suitability from available space.
- Show drag previews. Commit a completed move as one undoable edit. Reject nonpositive sizes, out-of-bounds geometry, broken references, overlapping openings and solid fixtures occupying the same space. Allow intended contact at shared edges. Explain the problem and preserve the last accepted revision.
- Default to feet and inches. Accept metric and imperial input with explicit units. Store exact lengths as integer micrometres. Convert only at input and display. Reject unsupported precision with a correction hint. A display toggle must never rewrite dimensions.
- A regulatory warning leaves a physically possible edit in place. Users can continue, save and export. Only accepted geometry drives generated outputs.

### Room and object catalog

**Add** is available beside the plan in every workspace. A first-time designer can complete these edits visually. Use **Room** for both open and enclosed uses. Kitchen and Living can share the same floor. Keep service groupings such as HVAC coverage out of the room creation workflow.

Before committing a wall edit, compare the proposed and accepted floor boundaries, including the shell. A new closed space triggers a room prompt regardless of wall count. Treat hosted doors as part of the boundary. Highlight the new space before placement and ask “This wall will create a separate room. What room is it?” Preselect labels already inside for confirmation and allow multiple uses. Require a use for each newly enclosed room, including both sides of a split when both are new. Do not require a label for an unchanged space or an open partition. Apply the wall and confirmed labels as one undoable change. Cancel restores the prior state. If a later edit removes the last label from a room that required identification, request a replacement or reopen the boundary. When removing a wall, preserve both labels and recompute the shared area once.

| Group | MVP choices |
| --- | --- |
| Room uses | Kitchen, bath, sleeping, living, dining, office, laundry, storage, entry |
| Kitchen and fittings | Sink, faucet, cooktop, refrigerator, cabinet |
| Bathroom | Vanity, toilet, shower |
| Furniture and decor | Bed, nightstand, wardrobe, sofa, table, stool, rug, plant |
| Openings | Door, window |

1. Add a room by choosing its use and an existing space. Show a movable label. Multiple labels can occupy the same enclosed region. Walls determine the physical area. Count that area once. Moving or removing a label leaves walls and objects intact. Adding a use alone creates no fixtures or materials. If a requirement needs an unknown subdivision of the shared area, report it as unresolved.
2. Add an object without restricting it to its suggested room category. Place it in available space and select it. Support drag, exact placement, inspection of dimensions and materials, removal and undo. If there is no fit, explain how much space is needed and preserve the design. Rugs may lie under furniture. Physical objects cannot overlap just because the room has two uses.
3. Attach a faucet to a sink or vanity with a free mounting position. Show the host in Properties. Move the fitting with the host. Identify both before removing the pair and restore both on undo. Count the faucet once, separately from the host. No inference of water supply or drainage.
4. Persist the same IDs, uses, positions, catalog parts and host references through visual and text edits, save and reopen. Reflect physical objects in 3D, the plan and draft quantities. Labels describe uses without adding geometry.

### Parts in Properties

Select an object to see its included parts, compatible additions and a short review prompt. Select a room label to see suggested objects for that use. Adding a suggested object places it within the same physical space if it fits. Removing the room label leaves those independent objects intact.

| Selection | Included in the sample assembly | Separate additions | Review |
| --- | --- | --- | --- |
| Cooktop | Surface, four heating zones, touch controls, housing | Oven module, range hood, splashback | Product compatibility, power, clearances and ventilation |
| Sink | Basin, rim, worktop | Faucet, drain assembly, waste trap | Mounting and service space |
| Faucet | Spout, cartridge, handle | Aerator, supply lines | Connections and fit |
| Window | Frame, glazing, sash | Screen, blind, latch | Operation and framing |
| Bed | Frame, slats | Mattress, headboard, drawer | Mattress fit and access |

Use the [sample catalog](mockups/components.js) for the other objects. These examples describe a proposed configuration. Review prompts do not imply that an accessory is required or that a check has passed.

- Included parts travel with the catalog definition. The materials list counts the assembly once. Show compatible additions separately and count each installed addition once.
- Give each added part a stable ID, a parent reference and an inspectable entry in Properties. Follow the link in either direction. Allow compatible parts to host their own additions. Prevent duplicates in an occupied position.
- Moving a parent carries its attachments. Removing it names the affected group or shows the number of attached parts. Restore the complete group on undo. Removing a child preserves the parent and its other parts.
- Display every current catalog addition in 3D relative to its parent. Show the hood above the cooktop, the oven below it and the splashback behind it. Update these positions during drag previews. Isolate the assembly in Close-up and return to the whole home without modifying the design. Selecting an attachment opens its Properties.
- Distinguish a catalog association from verified physical placement. If the part lacks geometry, identify its parent and retain its material record. Leave dependent clearance and installation questions unresolved.

### Design language

The [home DSL specification](dsl-spec.md) compares three alternatives. This draft uses option B, a compact, versioned language with one declaration per object. The following excerpt illustrates a window on an existing wall. Values are examples for testing.

```text
window W1 wall=South offset=2400mm width=900mm height=1000mm sill=850mm
```

The file pins the template and catalog versions and describes the shell, rooms, partitions, openings, fixtures and roof. Versioned references link optional site and engineering records. Include stable IDs, explicit units and catalog references. IDs survive moves and label changes. Validate references, units and duplicates. Do not execute input as code.

Parse while typing and show line-specific errors. Apply a valid draft as one revision. Keep incomplete text visible alongside a clearly labeled last accepted plan. Resolve or discard a pending draft before visual changes or export. Preserve unaffected text where practical. An exported design must parse back to equivalent geometry and site facts.

### Rule coverage and findings

The [Rule Engine specification](rule-engine-spec.md) defines the evaluation contract, rule logic, source references, draft previews and acceptance tests. This section covers how the editor uses those results.

#### Active MVP checks

- **MC02–04** check fixture placement, opening boundaries and overlapping cutouts. Reject invalid edits and highlight the affected items in both editors. Retain the prior design and documents.
- **MC07–08** compare foundation and roof evidence against the proposed home and site. Accept edits with warnings or unresolved checks. Keep saving and draft export available.

Group results by status. Link each issue to its component, evidence and next action. Never issue an overall compliance verdict. The fixed shell is a template limit. Container identification, structural cut reviews, factory approvals and setbacks remain outside these five automated checks.

**Architectural records.** Add roof and module support schedules to the house, and optional fire and foundation records to the site. Expose them in the editor and DSL. Save their evidence references and versions with the revision. Include schedules and missing evidence in the draft PDFs. Use those same records for step 2. Without a site, allow design and export, show house-only results and leave site comparisons unresolved.

### Generate draft constraints from regulations

**Proposed first scope.** In the Regulations panel, import a text-based PDF or paste a regulation excerpt. This workflow is optional for each design. Begin with explicit minimum or maximum lengths and areas for finished rooms, ceilings and openings. Scanned pages, complex tables and dependent formulas require manual review.

1. **Inspect the source.** Preserve document title, jurisdiction, edition, section and page or text range when available. Show extracted text alongside the source. Flag unreadable pages and missing metadata. Treat document content as data.
2. **Generate candidates.** The extractor identifies supported subjects, comparisons, quantities and units. Split multiple requirements into separate candidates with links to the original passage. Retain conditions, exceptions and cross-references. List unsupported passages and explain missing context. Never invent a threshold or infer that an empty result means no requirements apply.
3. **Review.** Show the quoted passage beside the proposed condition. Let the user correct fields, keep a draft or dismiss it. Preserve the original extraction and source when edited. A correction creates a new draft version.
4. **Preview.** Evaluate a selected draft against the current revision using only known measurements and comparison operators. Show the observed value, proposed criterion and affected objects. Mark unknown applicability, ambiguous units, absent facts and unresolved exceptions as unresolved. Never execute generated code. Preview results carry an Unverified label and cannot alter active checks, saved geometry or exported validation results.
5. **Revisit.** Store source excerpts, location, extraction version and candidate history locally. Reopening a draft reruns its preview against the current design. Professional verification and promotion into active checks remain separate from this MVP workflow.

See the [Rule Engine walkthrough](rule-engine-spec.md#follow-a-regulation-from-document-to-preview) for the extraction method and a worked example.

### Exports

Offer separate plan PDF, report PDF and editable DSL downloads. Each PDF page carries a prominent DRAFT watermark, design name, revision and page number. Use readable labels in print and grayscale.

- **Plan** — Dimensioned plan, units, scale indicator and a summary of unresolved checks and warnings.
- **Report** — Jurisdiction, assumptions, missing facts, check results, evidence, source versions, professional review needs and coverage gaps.
- **DSL** — Current accepted text with explicit units and version. Regulatory findings never block download.

Verify that every export matches the selected revision. If a newer edit arrives, finish the requested snapshot with its revision label. Show a retry action on failure without losing work.

## 3. Step 2 — Materials and construction guidance

Generate both views for every template and saved variation. Mark each as a draft and link rows to the corresponding design elements.

| Output | Minimum coverage | Revision behavior |
| --- | --- | --- |
| Bill of materials | Count shell, doors, windows and fixtures by catalog type. Show partition lengths and net lining areas by face, deducting each opening once per affected face. Show units, calculation basis, component IDs and missing specifications. | Moving a window preserves its count. Resizing it changes the affected lining area. Compare added, removed and changed items with the starting template. |
| Construction guidance | Group draft tasks by survey and review, shell preparation, partitions, openings, fixtures and final checks. Include dependencies, location, relevant materials, assumptions and professional review points. | Update affected references and locations. Remove obsolete tasks. Flag missing engineering details instead of inventing cutting, reinforcement or installation procedures. |

Quantities cover modeled geometry only. Exclude waste, pricing, supplier orders and unmodeled assemblies. Show unknown values as unknown, never zero. The two views are available in the app. Additional file formats are outside the agreed export scope.

## 4. Visual design

Use [the project brand](BRAND.md) with a restrained three-accent approach inspired by Anthropic’s [brand-guidelines skill](https://github.com/anthropics/skills/blob/main/skills/brand-guidelines/SKILL.md). Keep a light drafting surface and give color a consistent job.

| Role | Color | Use |
| --- | --- | --- |
| Workspace and paper | Mist `#F0F4F5` and white `#FFFFFF` | Quiet background, white drawing surface and rounded panels |
| Ink | Midnight `#073B4C` | Walls, labels, dimensions and button text |
| Sea green | `#06D6A0` | Primary action and current tool |
| Marigold | `#FFC145` | Missing information and unresolved checks |
| Coral | `#F78C6B` | Conflicts and warnings |

Use Instrument Sans for controls and JetBrains Mono for measurements and code. Use dark text on accent fills. Draw selection with a dark outline and handles. Keep the 3D palette muted so selected components stand out. Avoid decorative gradients. Use specific messages such as “Window W1 overlaps door D2. Move W1 along the south wall.”

## 5. Technical design

Both engines run in the local Python service. They share one design model. See the [workflow diagram](#how-a-home-becomes-a-set-of-documents) for the full path.

| Handoff | Data passed |
| --- | --- |
| Editor to Home Design Engine | Current home file, proposed edit, catalog version and optional site facts |
| Home Design Engine to Rule Engine | Proposed geometry, component IDs, material specifications, site facts and evidence references |
| Policy to Rule Engine | Applicable checks, rule versions, source references and whether a violation blocks the edit or raises a warning |
| Rule Engine to Home Design Engine | Edit decision, policy version and results for the proposed design. Each result identifies the check, affected object, observed value, required value, status, evidence and next action. |

**Example result.** Assume this site requires Class A. The proposed assembly for roof R1 has Class B evidence. MC08 returns a warning on R1 with the two classes and a link to the source. The plan labels the selected assembly, the report explains the discrepancy, the materials list flags that item and the instructions call for review. The software never silently substitutes a different roof.

### 5.1 Where the work happens

The MVP runs on one computer using the [project stack](TECH_STACK.md).

| Part | Responsible for |
| --- | --- |
| Browser · React and TypeScript | Displays the plan, text and 3D view. Holds unsaved work, selection, camera position and undo history. Shows a temporary outline while dragging. |
| Local service · FastAPI and Python | Translates edits into design text, calculates geometry, runs checks and prepares drawings, quantities, instructions and exports. Also extracts and previews draft constraints. |
| Local database · SQLite via SQLAlchemy Core | Stores templates, component definitions, saved designs and draft constraints with their sources. |

### 5.2 Follow a window move

Suppose window `W1` starts 2,400 mm from the start of the south wall. The user wants it 300 mm farther along that wall.

| In the plan | In the DSL editor |
| --- | --- |
| Drag W1 or enter a new offset. On release, the browser asks to move W1 to 2,700 mm. | Change `offset=2400mm` to `offset=2700mm` on W1’s line and apply the edit. |
| The backend locates W1 by ID and updates its offset in the design text. | The backend reads the submitted text and locates W1 by the same ID. |

Both paths produce the same proposed home. The Rule Engine checks it before any output changes.

- **If W1 overlaps a door**, the plan stays at 2,400 mm. The editor identifies both objects. Invalid text stays available for correction.
- **If the move fits while a roof warning remains**, both editors show 2,700 mm. The warning appears in the report. Saving and draft export remain available.
- **If the move fits without a warning**, the same updates occur. W1 keeps its ID and size. Its position changes in both views and the instructions. The window count stays the same.

Here, *accepted* means the software can represent the change. It says nothing about engineering approval.

### 5.3 How outputs stay consistent

The backend assigns each accepted version of the design a revision ID. A revision identifies the text, template, component catalog, site and evidence versions used for that calculation. Record the policy version alongside the design ID. A policy change reruns checks on the same home. Refresh all outputs together even when the geometry stays unchanged.

| Derived information | Calculation | Used by |
| --- | --- | --- |
| Physical geometry | Resolve walls and hosted openings from the shell origin. Measure offsets along the host wall and heights above the floor. Store lengths in integer micrometres. | Plan, 3D view and plan PDF |
| Design facts | Derive finished room sizes, opening locations and available site measurements from the geometry and supplied facts. | Built-in checks and optional draft previews |
| Components | Count stable component IDs and calculate lengths and areas from the same geometry. | Bill of materials and draft task locations |

The browser replaces the displayed results together. While recalculating, it labels the previous view as pending. A late response for an older edit cannot replace newer work. Switching units, zooming or rotating the camera only changes presentation.

**Save and reopen.** Save writes the accepted DSL, design ID, name, version references and timestamp together. Reopening rebuilds the model from the saved text. A copy gets a new design ID. If another tab saved a newer version, offer reload or save as a copy. A failed save leaves local edits intact.

**Export.** Capture the current accepted revision, including unsaved edits. Generate both PDFs from that snapshot and its built-in findings. The DSL download contains the matching source. If text edits are unfinished, ask the user to apply or discard them first.

### 5.4 Implementation reference

The browser calls one local API. Evaluation and preview do not save a design. Only explicit save operations change stored work.

| Browser action | API | Result |
| --- | --- | --- |
| Browse or reopen | `GET /templates`, `GET /designs`, `GET /designs/{id}` | Template and design summaries or the selected saved design |
| Apply an edit | `POST /evaluate` | Send candidate DSL or current DSL plus a visual command. Run both engines. Return the request ID and either edit errors or the accepted model, policy version, check results and derived outputs. |
| Save or duplicate | `POST /designs`, `PUT /designs/{id}` | Create a new record or update one if its last saved version still matches. |
| Extract requirements | `POST /regulations/extract` | Return candidate fields, source locations and extraction gaps. |
| Browse or save drafts | `GET /constraints`, `POST /constraints` | Read or append draft versions, corrections and dismissals. |
| Preview a draft | `POST /constraints/preview` | Compare a draft and design snapshot. Label findings with both versions. |
| Download | `POST /exports` | Rebuild the requested snapshot and return a PDF or DSL file, or explain why generation failed. |

Bind the service to the local computer. Seed the three templates on first use. Retain catalog versions referenced by saved designs. Choose libraries during build planning. See [Eraser editing notes](eraser/editing.md) for background on text and visual synchronization.

## 6. Acceptance and release

Run the following checks with isolated data. The MVP is complete only when both steps pass across all three templates and representative edits.

| Test | Expected result |
| --- | --- |
| Room closure | Stop a partition short and verify there is no prompt. Extend it to split the shell, preview the highlighted rooms, cancel and verify nothing changed. Retry with an existing label and an unnamed side. Require the missing use, confirm, then undo both changes together. |
| Shared room | Add Kitchen to Living. Save, reopen and verify both uses, unchanged walls, unchanged physical area and no extra fixtures. Remove just the new label. |
| Parts | Add an oven and range hood to one cooktop. Inspect both by ID in 3D. Drag the cooktop and verify the hood stays above it and the oven stays beneath. Remove only the oven. Save and reopen. Verify one hood, one cooktop and no extra line items for included heating zones. |
| Nested parts | Attach an aerator to a faucet on a sink. Remove the sink and undo. Restore all three IDs and both links. |
| Object and fitting | Add a bed, sink and faucet. Move the sink, check the faucet follows, then remove the pair and undo. Inspect positions, IDs and counts in the plan, DSL, 3D and materials. Reject an orphan faucet. |
| Start without land | A beginner can open each template, move a partition or fixture, inspect 3D, save and export without entering code or a parcel. Site checks explain missing data. |
| Round trip | Add a window visually, move it in the DSL and undo and redo the move. Both editors, dimensions, 3D openings, findings and exports agree on the same ID and revision. |
| Invalid edit | Try an overlapping opening, incomplete DSL and a missing host. The prior geometry survives. Correct the problem and apply exactly once. |
| Policy change | With one fixed home, change a test policy from Class B to Class A. The Class B roof now triggers a warning across the report, schedule, materials and tasks. Confirm the home file stays unchanged. A draft policy preview leaves every active output unchanged. |
| Hardcoded constraints | Run MC02–04 through both editors. Test edge contact, straddling a wall, a deleted host and overlapping door cuts. Change sites without moving the house. MC07 and MC08 must update while MC02–04 remain unchanged. |
| Evidence | Exercise a missing foundation plan, a mismatched anchor, unknown fire area, Class B against required A and a deck substitution. Compare revision IDs and evidence across the plan, report, quantities and instructions. |
| Regulatory behavior | Controlled rule fixtures exercise below, at and above a boundary, missing facts, unknown classification and exclusions. Add and clear site facts to refresh dependent checks. A physically possible violation remains editable. Unverified rules never pass. |
| Regulation extraction | Use a text PDF and a pasted equivalent with known expected fields. Verify source links, units, inclusive and strict comparisons, multiple clauses and exact boundary behavior. Flag a cross-reference, an unreadable page and unsupported text. Edit and reopen a draft. Verify the active report and design remain unchanged. |
| Local persistence | Save two designs, duplicate one, edit the copy and restart. Originals, templates and copy remain distinct. Simulate a failed save and a stale response. Neither loses accepted edits. |
| Units and output | Toggle units repeatedly. Geometry and quantities remain equivalent. Open both draft PDFs with failed and unresolved checks. Inspect watermarks, dimensions, findings and page breaks. Reparse the downloaded DSL. |
| Step 2 consistency | Add, move, resize and remove a window. Verify counts, net areas, task locations and removal against hand-calculated examples. Check all three baseline lists and task sequences. |

Use Vitest for editor state, pytest for model, rule and quantity fixtures, and Playwright in Chrome for browser journeys. Run through `npm test` with its own database. Visually inspect the plan, 3D view and PDFs, including keyboard-only use and browser console errors. Preserve `npm run dev` for local startup and `npm run seed` for explicit sample reset.

## 7. Boundaries and later milestones

Defer AI editing, cloud storage, sharing, accounts, 20-foot layouts, other jurisdictions, comprehensive rule extraction and automatic activation, DXF, IFC and GLB. Land discovery, site feasibility assessment, neighborhood planning, sourcing, pricing, delivery management and construction authorization are separate work. No offline guarantee is required.

After the MVP, have qualified architects or engineers verify applicable rules and review outputs within their authority. Benchmark equal revisions at the same review standard, including corrections. Target more than 50% less time, ideally 80%. Municipal acceptance comes later.
