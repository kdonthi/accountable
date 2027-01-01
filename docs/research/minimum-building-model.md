# Minimum building model for a 40-foot home

For the current proposal, see the [five-concept house data model](../entities.md). This earlier research traces inputs to drawings.

**The user can draw nothing if they accept a complete template.** Save which version they chose and what they changed. The referenced template and catalog are part of the source of truth. A screenshot or room outline loses the heights, materials and connections.

Scope is one permanent, single-level high-cube home in unincorporated Monterey County. No parcel selected. This is a proposed data model for coordinated drafts. The [existing mockups](../STATUS.md) only demonstrate parts of it.

## What to ask

1. **Who will live here?** Confirm intended use, sleeping arrangements and access needs. A bed icon cannot establish occupancy or accessibility requirements.
2. **Which layout works?** Choose Drift, Grove or Hollow. Confirm the entrance, privacy, fixed appliances and anything that must move. Accept defaults for everything else.
3. **Any constraints on services or construction?** Record known utility limits and whether conversion happens on site or in a factory. Allow unknowns.

Only draw changes. Move a partition, mark an opening on a wall or place a fixture. A new room use can share an existing space. Loose furniture is optional unless testing fit. Budget helps rank options but does not locate a wall.

## What the model must know

| Stored once | Minimum content | Usually supplied by |
|---|---|---|
| Design identity | Revision, intended use, jurisdiction, template and catalog versions, units, origin and finished-floor datum | App and brief |
| Shell and assemblies | Shell type, actual or assumed dimensions, wall faces, floor and roof levels, slopes, layer thicknesses and material references | Template, later verified against the unit |
| Spaces | Wall endpoints, heights and assembly IDs. Link each use to a bounded region or an open zone | Layout |
| Openings | ID, host face, offset from a named end, width, height, sill, operation and product reference | Layout and catalog |
| Fixed objects | ID, type, position, orientation, mounting height, host and product reference | Layout and catalog |
| Services | Equipment, connection points, demands and connection relationships. Record routes separately when chosen | Catalog and system designer |
| Evidence | Source, assumption or confirmation, affected revision and outstanding decisions | App and reviewers |

A project can reference an immutable snapshot instead of copying every value. Resolve it before exporting. Derive areas, schedules, projections and quantities from that snapshot. Store proposed choices separately until accepted. Never substitute zero for unknown.

**Add when a parcel exists.** Link the building to surveyed coordinates, north, elevation, boundaries, terrain, existing features, hazards, utility tie-ins and soil information. Link professional drawings, calculations and approvals to the exact design and site revision. A user can supply a parcel reference without drawing a survey.

## Work backwards from the sheets

Each row describes a drawing family, not a required sheet count. “Input” includes inherited defaults. “Generate” means reproducible from those inputs. Professional tasks are suggested handoffs, not a claim that each sheet requires a separate license.

| Sheet | Input or choice | Generate | Still needs judgment or evidence |
|---|---|---|---|
| Cover and index | Scope, revision, intended use | Titles, sheet list, assumptions and omissions | Address, classification, applicable codes, responsible preparers |
| Architectural plan | Shell, partitions, uses, doors and fixed objects | Dimension strings, areas, door swings and clearance overlays | Confirm usability, access and finished dimensions |
| Elevations, sections and roof | Levels, openings, roof geometry, layered assemblies | Project four faces, slice sections, show heights and slopes | Weatherproofing, drainage, thermal bridges and verified assembly details |
| Interiors and schedules | Cabinets, fixture heights, finishes, selected models | Interior views, finish areas and product counts | Fit, installation details, substitutions and wet-area detailing |
| Container openings | Shell faces, hosted openings and service penetrations | Locate proposed openings and remaining wall segments | Verify actual steel, condition, load paths and reinforcement before cutting |
| Structural and foundation | Shell records, additions, supports, placement and ground data | Overlay support locations and flag clashes with proposed penetrations | Engineer determines loads, connections, anchorage, foundation and calculations |
| Mechanical | Room volumes, envelope, equipment preferences and outdoor locations | Equipment schedule, air terminals and reserved space if selected | Loads, ventilation, sizing, condensate and routes |
| Electrical and lighting | Appliances, ratings, fixtures, controls and utility service | Device plan and connected-load inventory from known ratings | Service capacity, demand, circuit design, protection and panel schedule |
| Plumbing | Fixture ports, water heater, supply and waste endpoints with elevations | Fixture list, connection diagram and unresolved endpoints | Pressure, pipe sizes, slope, venting and feasible routes |
| Energy, Title 24 Part 6 | Oriented site, climate, assembly performance, glazing and systems | Areas by orientation and inputs for compliance tools | Confirm compliance path, calculations, documentation and field checks |
| Fire and life safety | Sleeping uses, travel paths, operable clear openings, alarms and site hazards | Map exits, flag missing product data and compare known dimensions | Confirm egress, fire exposure, access, water supply and suppression scope |
| Civil and site | Survey, placement, grades, easements, roads and utilities | Footprint, measured distances and utility overlays | Verify setbacks, drainage, grading, erosion control and service feasibility |
| Landscape | Existing trees, planted areas, species and irrigation zones | Areas, counts and water-budget inputs | Determine applicability, planting restrictions, irrigation and water budget |

**AI can suggest** a layout, fixture selection or route. If two valid solutions fit the same inputs, the result is a proposal. Record the accepted choice before publishing dependent sheets. An engineer's decisions stay linked to their supporting documents.

## Test the minimum with one edit

Use the [Cypress 40 example](../mockups/package.html). W02 starts 144 inches from the left end and spans 96 inches. Shrink it to 48 inches about its center.

- **Recompute** the offset to 168 inches. Update the plan, elevation, opening register and affected quantities. Window count stays four.
- **Ask only when needed.** If the catalog lacks a matching product, leave product performance and clear opening unknown.
- **Reopen review** for the changed wall, glazing inputs and any escape check relying on W02. Keep unrelated plumbing decisions.
- **Stop at the missing fact.** Without a site, publish the home drawings with exclusions. Leave site placement, final foundation, energy compliance and approval unresolved.

The example demonstrates geometry and pricing changes. Review invalidation and compliance checks are proposed behavior.

## Research basis

- [Monterey County drawing guide](https://www.countyofmonterey.gov/government/departments-a-h/housing-community-development/permit-center/forms-applications/preparing-building-plans) lists drawing families and conditional requirements. [Submittal requirements](https://www.countyofmonterey.gov/government/departments-a-h/housing-community-development/permit-center/forms-applications/building-permit-submittal-requirements) distinguish a reusable home design from a project submission. Check the [code change notice](https://www.countyofmonterey.gov/home/showpublisheddocument/143336/638986397388900000#page=1) and local amendments for the filing date.
- [County site guidance](https://www.countyofmonterey.gov/government/departments-a-h/housing-community-development/development-services/building-services/preparing-a-site-plan) identifies parcel features. [Landscape guidance](https://www.countyofmonterey.gov/government/departments-a-h/housing-community-development/planning-services/current-planning/getting-started/landscape-plan-submittal) identifies discretionary permits and CalAm service as relevant triggers.
- [California HCD](https://www.hcd.ca.gov/building-standards/fbh/inspections) distinguishes factory approval from local installation inspection when that program applies. Confirm the path before assigning review responsibilities.
- [California Energy Commission forms](https://www.energy.ca.gov/programs-and-topics/programs/building-energy-efficiency-standards/2025-building-energy-efficiency-3) distinguish design compliance, installation and verification. [Residential manual](https://efiling.energy.ca.gov/GetDocument.aspx?DocumentContentId=100152&tn=263540#page=33) describes comparing compliance inputs with plans.
- [LA County drawing index](https://dpw.lacounty.gov/building-and-safety/docs/ADU_B_1200.pdf#page=1) illustrates separate floor, electrical, roof and foundation drawings. [San Luis Obispo checklist, page 2](https://www.slocounty.ca.gov/departments/planning-building/forms-documents/building-%28construction%29-forms-and-documents/construction-permit-application-package/residential-construction-permit-submittal-requirem#page=2) illustrates system details. [San Diego container bulletin](https://www.sandiego.gov/development-services/forms-publications/information-bulletin/149) illustrates engineering review of openings. These examples do not govern Monterey.
- [Commercial container package](https://permitcontainerhomes.com/shop/u-shaped-container-home-plans/) describes cutout sheets and unfinished structural templates. Only the public description was reviewed.

The proposed minimum is an inference from those outputs. It has not been validated by a local plan reviewer.
