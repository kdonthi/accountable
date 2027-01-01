# Home Design Engine

**The first-level housing plan is the source of truth for the entire construction drawing package.** It must contain or explicitly reference everything needed to regenerate every required sheet from one saved revision. The floor plan is one view of that housing plan.

Work backwards from the package. Every dimension, material, system connection, route, detail, calculation and professional decision must be recorded in the plan, linked to a specific version of its source or reproducible from those inputs. A correction made during drawing review belongs back in the plan. No design decision may live only in a finished drawing, a generator script or an AI conversation.

**Success test.** Give an independent team the saved plan and the resources it identifies. Without seeing the original drawings or asking for missing design decisions, they should be able to reproduce the same design across the entire package. If any required input is missing, the plan must identify the gap and the affected sheets. The package remains incomplete.

**Reference design confirmed.** One 40-foot shipping container in unincorporated Monterey County, California.

## Problem

We want to make permanent, independent homes affordable enough for a city to provide to people experiencing homelessness. Standardizing one home could reduce repeated design work. But even a small change, like adding a window, can leave the floor plan, materials list and builder’s instructions out of sync.

Can a designer change a standard home once and give local professionals a consistent set of documents to review?

## Long-term product vision

A designer on our housing team can adapt a standard home without redrawing it or updating each document by hand. Local builders, architects and engineers can see what changed, question the assumptions and identify work that still needs professional judgment.

The home should give residents privacy, a kitchen, a bathroom and space for everyday life. Eventually, users should be able to design an interior from scratch or ask an AI assistant to revise an existing layout in plain language. Expand to other home designs, construction methods and cities over time. A team should be able to turn a jurisdiction’s published requirements into reviewed, reusable rules and apply them to a design without rebuilding the editor.

## MVP

The MVP delivers a subset of the package. The same source-of-truth requirement applies to every output from day one. A designer can start without a parcel and add site evidence and professional decisions to the plan as they become available.

Build two connected engines. The Home Design Engine turns layout and material choices into a home model. The Rule Engine checks that model against design constraints and applicable regulations before generating the drawings, report, materials list and instructions.

Choose from three editable layouts for a single 40-foot container in unincorporated Monterey County without selecting a parcel. Users can add rooms, combine uses in one space and arrange furniture, appliances, fixtures and fittings from a catalog. They can move interior walls, doors and windows within design constraints. Keep outputs consistent as the design changes and check it against a limited set of California and Monterey County requirements, with unverified checks clearly marked.

### Users

The founder is the first designer and has no architectural training. The editor should also be usable by other beginners. Architects and engineers will review the generated documents after the MVP.

### Expected inputs

- A chosen layout template and a catalog of materials and components. Site information is optional.
- Design constraints and applicable local requirements. Users can optionally supply a housing regulation document.
- The designer’s choices, entered visually or through a text-based design language (DSL).

### MVP delivery order

Both steps belong to the MVP.

**Step 1 — Design and validation**

- Two synchronized ways to edit the home directly in the app — an interactive, dimensioned 2D floor plan and a full DSL editor.
- A 3D view of the same design.
- A way to generate draft constraints from housing regulations, trace them to the original text and preview their effect on a design.
- A validation report that distinguishes checks on the home, the site and their compatibility. Explain conflicts, uncertainties and items requiring professional review.
- PDF exports of the floor plan and validation report, plus an editable DSL file.

**Step 2 — Materials and construction guidance**

Immediately follow with a bill of materials and draft construction instructions that stay in sync with the design.

### Constraints

- Run locally in a desktop browser and support multiple saved designs.
- Support metric and imperial measurements.
- Make the limits of automated checks clear. All documents are drafts for professional review.

### MVP completion criteria

The MVP is complete when both steps work correctly across all three templates and representative variations.

- Users can configure a standardized home without architectural drafting expertise.
- Saved designs survive a restart. Editing a copy leaves the original unchanged.
- Reopening the saved housing plan and resolving its references regenerates every MVP output without manual corrections or hidden project inputs.
- Users can understand and resolve design issues the engine identifies.
- Users can compare generated constraints with their sources and identify missing context. Draft constraints cannot change the active validation report.

### Outside the MVP

DXF, IFC and GLB exports, 20-foot container layouts, cloud storage, accounts, sharing and AI-assisted editing are deferred. Only unincorporated Monterey County needs local rule coverage. Comprehensive code extraction, a dedicated rule language and support for additional jurisdictions can follow later.

Land discovery, site feasibility, neighborhood planning, supplier pricing, procurement and delivery management belong outside this release. Full code coverage, permit-ready drawings and construction authorization are also out of scope.

## After the MVP

- **Professional review** — Ask an architect, civil engineer or construction engineer qualified and authorized to sign off on the relevant work to verify the rules and review the outputs.
- **Time savings** — Demonstrate more than 50% less revision time than a comparable manual workflow. Aim for 80% without sacrificing accuracy.
- **Later municipal review** — Seek acceptance of a generated design from a municipal reviewer.

## Questions deferred to the design stage

- Which housing classification should we use for the example?
- Which code path and site evidence apply to the selected roof and foundation checks?
