# Home Design Engine

**Reference design confirmed.** One 40-foot shipping container in Hollister, California.

## Problem

We want to make permanent, independent homes affordable enough for a city to provide to people experiencing homelessness. Standardizing one home could reduce repeated design work. But even a small change, like adding a window, can leave the floor plan, materials list and builder’s instructions out of sync.

Can a designer change a standard home once and give local professionals a consistent set of documents to review?

## Long-term product vision

A designer on our housing team can adapt a standard home without redrawing it or updating each document by hand. Local builders, architects and engineers can see what changed, question the assumptions and identify work that still needs professional judgment.

The home should give residents privacy, a kitchen, a bathroom and space for everyday life. Eventually, users should be able to design an interior from scratch or ask an AI assistant to revise an existing layout in plain language. Expand to other home designs, construction methods and cities over time. A team should be able to turn a jurisdiction’s published requirements into reviewed, reusable rules and apply them to a design without rebuilding the editor.

## MVP

Choose from nine editable layouts for a single 40-foot container in Hollister without selecting a parcel. Users can move interior walls, doors, windows and fixtures within design constraints. Keep outputs consistent as the design changes and check it against a limited set of California and Hollister requirements, with unverified checks clearly marked.

### Users

The founder is the first designer and has no architectural training. The editor should also be usable by other beginners. Architects and engineers will review the generated documents after the MVP.

### Expected inputs

- A chosen layout template. Site information is optional.
- Design constraints and applicable local requirements.
- The designer’s choices, entered visually or through a text-based design language (DSL).

### MVP delivery order

Both steps belong to the MVP.

**Step 1 — Design and validation**

- Two synchronized ways to edit the home directly in the app — an interactive, dimensioned 2D floor plan and a full DSL editor.
- A 3D view of the same design.
- A validation report that explains conflicts, uncertainties and items requiring professional review.
- PDF exports of the floor plan and validation report, plus an editable DSL file.

**Step 2 — Materials and construction guidance**

Immediately follow with a bill of materials and draft construction instructions that stay in sync with the design.

### Constraints

- Run locally in a desktop browser and support multiple saved designs.
- Support metric and imperial measurements.
- Make the limits of automated checks clear. All documents are drafts for professional review.

### MVP completion criteria

The MVP is complete when both steps work correctly across all nine templates and representative variations.

- Users can configure a standardized home without architectural drafting expertise.
- Saved designs survive a restart. Editing a copy leaves the original unchanged.
- All generated outputs remain consistent with the design model.
- Users can understand and resolve design issues the engine identifies.

### Outside the MVP

DXF, IFC and GLB exports, 20-foot container layouts, cloud storage, accounts, sharing and AI-assisted editing are deferred. Only Hollister needs real rule coverage. Automated extraction from code documents, a dedicated rule language and support for additional cities can follow later.

Land discovery, site feasibility, neighborhood planning, supplier pricing, procurement and delivery management belong outside this release. Full code coverage, permit-ready drawings and construction authorization are also out of scope.

## After the MVP

- **Professional review** — Ask an architect, civil engineer or construction engineer qualified and authorized to sign off on the relevant work to verify the rules and review the outputs.
- **Time savings** — Demonstrate more than 50% less revision time than a comparable manual workflow. Aim for 80% without sacrificing accuracy.
- **Later municipal review** — Seek acceptance of a generated design from a municipal reviewer.

## Questions deferred to the design stage

- Which housing classification should we use for the example?
- Which candidate California and Hollister rules should a qualified professional verify first?
