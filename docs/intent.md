# Home Design Engine

**The user designs the floor plan. The engine works out the rest and generates the entire construction package for professional review.** The user can inspect and override any proposed design decision.

## Problem and purpose

Our ultimate goal is to make permanent, independent homes affordable enough for cities to provide to people experiencing homelessness. Each home should offer privacy, a kitchen, a bathroom and space for everyday life.

Our immediate priority is to automate construction documentation. Even moving a sink can change pipe routes, material quantities and installation instructions. Coordinating those changes by hand takes expertise and makes inconsistencies easy to miss.

## Users

The first designer is the founder, who has no architectural training. Eventually, anyone should be able to design a home. Architects and engineers should receive an otherwise complete package to review and approve. Builders should be able to understand how to construct the home from that package.

## One plan, many views

**The first-level housing plan is the source of truth for the entire package.** The floor plan is one view. A saved revision must record, reference by version or make it possible to reproduce every dimension, material, connection, route, detail, calculation and professional decision. Corrections go back into the plan. No decision may live only in a drawing, generator script or AI conversation.

The designer should be able to explore the house by location, room and object in a calm, uncluttered interface. Show each thing once in context and reveal its details on demand. The designer should never have to reconcile repeated representations across sheets.

For example, select the kitchen sink to see its connections, proposed routes and materials together. Move it once and the engine updates the floor plan, plumbing drawings, bill of materials and installation instructions. A reviewer can trace the same sink to its services and spot a missing drain connection.

## MVP

Prove the full workflow with one 40-foot shipping container in unincorporated Monterey County, California. The container is a constrained example. The longer-term goal includes other home designs, construction methods and jurisdictions.

The housing classification, applicable code path and site evidence for roof and foundation checks remain open for the reference design.

### Design and automation

- Design the floor plan visually, including rooms, walls, openings, furniture and fixtures. Use a catalog of components and materials.
- Derive as much as possible from the layout, catalog, design constraints and applicable rules, including system layouts, connections, routes, sizes and quantities. Let the designer adjust proposals and preserve explicit overrides as the design changes.
- Start without a parcel and later adapt the same design to a real site. Use reasonable, clearly labeled assumptions when information is missing. Show what depends on each assumption and update affected outputs when evidence arrives.
- Allow changes that violate a regulation during design. Explain the conflict and block final package completion until it is resolved. An override cannot waive a requirement.
- Keep drafts useful while evidence is missing. Identify affected sheets and calculations, such as the foundation design when soil conditions are assumed. A generic draft can include every sheet while still lacking the evidence needed for site-specific completion.

### Required outputs

Generate the following together from one saved revision, ready for professional review.

- Architectural drawings, including dimensioned floor plans, elevations and sections
- Site and foundation plans
- Structural drawings and calculations
- Mechanical, electrical and plumbing drawings
- Energy and regulatory compliance documentation
- Material specifications and a bill of materials
- Construction details and instructions
- A validation report covering the home, the site and their compatibility, with conflicts, assumptions, unverified checks and matters requiring professional review clearly identified

### Essential constraints

- Run locally in a desktop browser. Support multiple saved designs that survive a restart and can be copied and edited independently.
- Keep an interactive, dimensioned 2D floor plan and a full text-based design language (DSL) editor synchronized. Provide a 3D view of the same design. The visual workflow must stand on its own.
- Export the floor plan and validation report as PDFs and the editable design as a DSL file.
- Extract proposed rules from regulation documents, trace them to the source text and preview their effect. Only reviewed rules may affect active validation. Make the limits of automated coverage clear.
- Generated documents remain drafts until professional review and approval. Generation alone does not authorize construction.

## MVP success criteria

All four outcomes are required.

1. **Independent use.** The founder can design and revise a home, understand the engine’s choices and resolve issues without architectural training or manually specifying routine technical details.
2. **Reproducibility and consistency.** An independent team can regenerate the same design across every output from the saved revision and its identified resources, without the original drawings, hidden inputs, follow-up questions or manual corrections.
3. **Professional review.** Qualified professionals can verify the design, calculations and assumptions and approve the package without substantial redesign.
4. **Construction clarity.** A builder can determine how to construct the home from the package without guessing at missing or contradictory instructions.

The MVP fails if the designer needs architectural knowledge, must routinely supply decisions the engine could derive, or cannot trust the accuracy and consistency of the drawings.

## Outside the MVP

Accuracy takes priority over cost optimization. Starting templates and support for both metric and imperial measurements are optional. Supplier pricing, procurement, delivery management, land discovery, site feasibility studies and neighborhood planning are deferred.

Other container sizes, additional jurisdictions, exhaustive automated code coverage, a dedicated rule language, conversational AI editing, cloud storage, accounts, sharing and DXF, IFC and GLB exports can follow later. Permit submission and municipal approval are separate milestones.

## After the MVP

Measure revision time against a comparable manual workflow. Target more than 50% savings and aim for 80% without sacrificing accuracy. Seek municipal acceptance of a generated design.
