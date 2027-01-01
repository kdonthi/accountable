# Cypress 40 decision register

[Open the PDF](Cypress-40.pdf) · [Geometry snapshot](model.json)

The brief fixes the 40 ft high cube, single-level home, essential uses and Monterey County context. The layout, dimensions inside the shell, site example and equipment choices are illustrative. Inputs below include assumptions inherited from other sheets. Calculations describe this design only. No parcel, approvals or product certifications are supplied.

## Reading the model

This is a single worked example. The home-diagrams renderer expects a conventional home and garage. This study uses a separate [vector drawing module](drawing.py) for a container. The JSON is an exported snapshot. Some dimensions, service symbols and annotations are placed directly in drawing code.

| Change | Records to revisit | Sheets to compare |
| --- | --- | --- |
| Move the galley window | W4, sink center, worktop height and product data | A101, A201, A301, A302, A401, A502, A601, S103, S104, EN101 |
| Resize the shower | Shower, WC, D2, drain and fixture ports | A103, A402, A503, A602, P101, P102 |
| Change the interior lining | Finished width, usable height and equipment clearance | A102, A301, A302, A501, EN101 |
| Select a parcel | Replace the test lot with a survey, orientation, site conditions and service locations | C101, C102, S101, S105, M101, E101, P101, P102, EN101 |

The set deliberately leaves structural sizing, utility routing, site-specific details, life safety validation and energy certification to the design team. Do not use it as verified training labels for those decisions.

## [G001 · Container home study](Cypress-40.pdf#page=1)

- **Inputs** — The project brief calls for one 40 ft high cube with a kitchen, private bathroom and everyday living space. No site selected.
- **AI proposal** — Use a single open studio, one enclosed bath and a long-wall entrance. The exterior colors and trim are illustrative.
- **Derived** — The nominal shell spans 12,192 x 2,438 x 2,896 mm. The assumed interior dimensions drive all plans.
- **Review** — Confirm use, housing classification, site, construction route, accessibility and shell suitability with the local team.

## [G002 · Drawing index](Cypress-40.pdf#page=2)

- **Inputs** — The proposed sheet list groups architecture, site, structure, building services and energy.
- **AI proposal** — Use one consistent sheet frame and a separate decision record for every view.
- **Derived** — Two general, two site, fifteen architectural, five structural and six service or energy sheets.
- **Review** — Confirm actual submittal scope and required signatures with the authority for the eventual parcel.

## [C101 · Placement study](Cypress-40.pdf#page=3)

- **Inputs** — Use the nominal 12,192 x 2,438 mm shell. Survey, utilities, street and orientation are unknown.
- **AI proposal** — Use a 24 x 16 m test rectangle, 5 m from the left edge and 6 m from the front. Assume the entry faces the street.
- **Derived** — Subtract the nominal shell and chosen offsets from the test rectangle to find remaining distances.
- **Review** — Survey the real site. Verify title limits, zoning, access, service availability, hazards and setbacks.

## [C102 · Levels and drainage](Cypress-40.pdf#page=4)

- **Inputs** — Use C101 for relative positions. Soil, ground levels and authorized discharge locations are missing.
- **AI proposal** — Mark four boundary points and two near the home for a discussion of survey coverage.
- **Derived** — No slope can be computed from horizontal distance alone. All six elevation values remain unknown.
- **Review** — A civil designer needs actual topography, finished levels and discharge conditions to design drainage and erosion control.

## [A101 · Space plan](Cypress-40.pdf#page=5)

- **Inputs** — Use the 40 ft shell, intended uses and assumed finished dimensions. No separate bedroom requested.
- **AI proposal** — Place sleeping at the left end. Group cooking and bathing at the right. Leave the entry within the open room.
- **Derived** — P1 divides a 9,600 mm studio from a 2,100 mm bathroom with a 100 mm partition between them.
- **Review** — Review privacy, escape, ventilation, daylight, furniture access and door clearances.

## [A102 · Dimension plan](Cypress-40.pdf#page=6)

- **Inputs** — Use the A101 layout and A601 nominal opening offsets. Dimensions are in mm.
- **AI proposal** — Use the same finished origin for every horizontal chain. Separate finished sizes from external shell dimensions.
- **Derived** — The front chain sums to 11,800. Studio, partition and bathroom total the same length.
- **Review** — Field-check the unit, finish thicknesses, tolerances, clearances and all setting-out dimensions.

## [A103 · Furniture and fixtures](Cypress-40.pdf#page=7)

- **Inputs** — Include a bed, two seats, storage, kitchen appliances and a complete bathroom.
- **AI proposal** — Use a compact sofa and a movable table. Leave most of the front edge open for circulation.
- **Derived** — Eleven modeled objects include two counter-mounted items. Tags follow the footprint list below.
- **Review** — Check product access, door swings, usable clearances and any required accessible route. Test with the resident.

## [A201 · Long elevations](Cypress-40.pdf#page=8)

- **Inputs** — Use A601 opening sizes, exterior dimensions and the A302 vertical budget.
- **AI proposal** — Center the finished length in the nominal shell. Use symbolic ribs and omit unverified equipment.
- **Derived** — Each finished end sits 196 mm inboard. Rear view reverses the opening positions for an outside observer.
- **Review** — Verify actual ribs, frame depths, entry landing, opening reinforcement, water control and finishes.

## [A202 · End elevations](Cypress-40.pdf#page=9)

- **Inputs** — Use the high-cube width and height. There are no scheduled openings on either short end.
- **AI proposal** — Show generic end panels because the actual cargo door configuration is unknown.
- **Derived** — The two nominal end outlines are identical. Floor datum is 230 mm above the shell base in this study.
- **Review** — Inspect cargo doors, corner fittings and existing damage. Confirm protection and final grade.

## [A301 · Kitchen cross section](Cypress-40.pdf#page=10)

- **Inputs** — Use counter depth, window sills, ceiling height and the nominal outer envelope.
- **AI proposal** — Place equal width allowances on each side. Show the space between shell and interior as unresolved.
- **Derived** — 2,200 minus 600 leaves 1,600 mm across the kitchen at this cut, before projections.
- **Review** — Review interior build-up, actual clearance, faucet operation, glazing and continuity of insulation.

## [A302 · Longitudinal section](Cypress-40.pdf#page=11)

- **Inputs** — Use the back row of A103, wall openings, finished height and shell dimensions.
- **AI proposal** — Reserve an illustrative 230 mm floor zone. Allocate the remaining difference to the upper zone.
- **Derived** — The section passes through solid P1 at Y = 1,900. A301 uses the same floor and ceiling levels.
- **Review** — Review headroom, roof and floor assemblies, structure, service depth and moisture control.

## [A401 · Galley elevation](Cypress-40.pdf#page=12)

- **Inputs** — The galley and fridge occupy the back wall of the studio.
- **AI proposal** — Center W4 on the sink. Show a low tap and base storage as options.
- **Derived** — The fridge ends 100 mm before the partition. The sink and window share x 7850.
- **Review** — Check tap reach, hob ventilation, appliance clearances and fridge door swing.

## [A402 · Bathroom elevations](Cypress-40.pdf#page=13)

- **Inputs** — The bathroom has a vanity, WC, shower and high frosted window.
- **AI proposal** — Fit a short mirror below W5. Show a possible shower fitting location.
- **Derived** — The 850 mm vanity top leaves 800 mm to the window sill.
- **Review** — Check mirror usability, shower entry, fixture spacing and privacy.

## [A403 · Sleeping area elevations](Cypress-40.pdf#page=14)

- **Inputs** — The sleeping area shares the studio with the living space.
- **AI proposal** — Place the pillow end toward x 0 and leave the front side open for access.
- **Derived** — The 1370 mm bed leaves 730 mm at the front and 100 mm at the back.
- **Review** — Verify mattress height, bedding space and access to W1 across the aisle.

## [A501 · Side wall allowance](Cypress-40.pdf#page=15)

- **Inputs** — The concept uses an outside width of 2438 mm and a finished width of 2200 mm.
- **AI proposal** — Split the difference equally for this space check.
- **Derived** — Both sides together consume 238 mm before any further loss of interior width.
- **Review** — Survey the shell. Confirm insulation, moisture control, fire performance and services.

## [A502 · Window head and jamb](Cypress-40.pdf#page=16)

- **Inputs** — The back window spans x 7300 to 8400 above the worktop.
- **AI proposal** — Use W4 to study the transitions at the upper and side edges.
- **Derived** — The head sits 1800 mm above the floor and 600 mm below the ceiling.
- **Review** — Obtain structural review before cutting. Resolve flashing, drainage and thermal bridging.

## [A503 · Shower junction](Cypress-40.pdf#page=17)

- **Inputs** — The shower occupies 900 x 900 mm opposite the WC.
- **AI proposal** — Study a central drain and trace the wet boundary around one wall junction.
- **Derived** — The shower edge at y 900 leaves 550 mm to the WC at y 1450 where they overlap in x.
- **Review** — Check user clearance, floor support, outlet routing, waterproofing and required falls.

## [A601 · Door and window schedule](Cypress-40.pdf#page=18)

- **Inputs** — The model includes two doors and five windows. No manufacturer models have been selected.
- **AI proposal** — Use a high privacy window in the bathroom and a lower sill in the living area.
- **Derived** — Each head height is the sill plus the opening height. Door sills use finished floor as zero.
- **Review** — Verify rough openings, clear dimensions, glazing, egress, operation and reinforcement before procurement.

## [A602 · Appliances and fixtures](Cypress-40.pdf#page=19)

- **Inputs** — The kitchen and bathroom contain six primary appliances or plumbing fixtures.
- **AI proposal** — Use generic equipment footprints and identify services before selecting products.
- **Derived** — Four fixtures require water and drainage. P101 and P102 reference the same four positions.
- **Review** — Check product data, service points, electrical ratings, installation and maintenance access.

## [S101 · Foundation review plan](Cypress-40.pdf#page=20)

- **Inputs** — One container. No parcel, survey, soil report or ground elevations supplied.
- **AI proposal** — I used the four shell corners as survey references and left the support layout open.
- **Derived** — The exterior rectangle covers 29.72 m². Its diagonal is 12.433 m.
- **Review** — A surveyor, geotechnical specialist and structural engineer must establish site conditions and design the supports.

## [S102 · Shell and load paths](Cypress-40.pdf#page=21)

- **Inputs** — The finished interior measures 11,800 x 2,200 x 2,400 mm. The original framing condition is unknown.
- **AI proposal** — I separated gravity, lateral and foundation questions to guide the shell inspection.
- **Derived** — 4 proposed front openings project onto the finished face. See S103 for both sides.
- **Review** — Trace load paths through the actual framing and assess whether changes require reinforcement or temporary support.

## [S103 · Proposed opening map](Cypress-40.pdf#page=22)

- **Inputs** — The plan places an entry and five windows in the two long walls.
- **AI proposal** — I kept the back wall in plan coordinates so offsets on both faces can be compared directly.
- **Derived** — End X equals start plus width. Head Z equals sill plus height. Wall gaps exclude finish allowances at the ends.
- **Review** — Survey steel positions and obtain product clearances. A structural engineer must review each opening before cutting.

## [S104 · Connection interfaces](Cypress-40.pdf#page=23)

- **Inputs** — The layout includes a front door, a window over the sink and a sliding bathroom door.
- **AI proposal** — I marked three junctions for review and left fasteners and attachment methods unspecified.
- **Derived** — W4 has 300 mm between the counter top and the finished sill.
- **Review** — Check substrates, corrosion protection, water entry and movement. Coordinate attachment details with the engineer.

## [S105 · Roof design review](Cypress-40.pdf#page=24)

- **Inputs** — No roof equipment is planned. The roof profile, condition and drainage route are unknown.
- **AI proposal** — I indexed the edges for inspection and left slopes and drain locations open.
- **Derived** — The 12,192 x 2,438 mm outline gives a plan area only. Actual surface area depends on the roof profile.
- **Review** — Verify roof capacity, connections and drainage with the design team. Review any new penetration or added load.

## [M101 · Heating, cooling and ventilation](Cypress-40.pdf#page=25)

- **Inputs** — The studio includes a hob. A sliding door separates the shower and WC from the studio.
- **AI proposal** — Try one room unit in the studio and separate exhaust at the hob and bath.
- **Derived** — The bathroom sits beyond the partition, outside the direct air path shown.
- **Review** — Review loads, outdoor air, noise, condensation and exterior equipment locations.

## [E101 · Power demand locations](Cypress-40.pdf#page=26)

- **Inputs** — The plan locates furniture, a galley and a bathroom. No utility service is specified.
- **AI proposal** — Group demand by activity and identify mechanical equipment separately.
- **Derived** — Six activity locations and two mechanical tags appear on the plan. Hood B shares cooking location 4.
- **Review** — Confirm equipment ratings, supply, distribution and outlet layout with an electrical designer.

## [E102 · Lighting and controls](Cypress-40.pdf#page=27)

- **Inputs** — The open room supports sleep, seating, entry and cooking. The bath is enclosed.
- **AI proposal** — Give each activity independent control. Pair lights over seating and the worktop.
- **Derived** — Five groups contain seven proposed ceiling lights. Dashed lines link lights in a group.
- **Review** — Review light levels, glare, switching locations and fixture selection for the bathroom.

## [P101 · Water supply](Cypress-40.pdf#page=28)

- **Inputs** — The galley has a sink. The bath includes a vanity, WC and shower.
- **AI proposal** — Study a shared hot water source for the sinks and shower. Leave its location open.
- **Derived** — Four fixtures use cold water. Three also use hot water in this study.
- **Review** — Confirm the source, heater, delivery conditions and available routing space.

## [P102 · Drainage and venting](Cypress-40.pdf#page=29)

- **Inputs** — The same four fixtures shown on P101 require drainage. Site elevations are unavailable.
- **AI proposal** — Use the sink and shower as the limits of the fixture study.
- **Derived** — The symbols span 3.50 m along the home. Actual drain lengths depend on the selected fixtures and routes.
- **Review** — Review the floor structure, drainage, venting and site connection together.

## [EN101 · Energy model inputs](Cypress-40.pdf#page=30)

- **Inputs** — Use the finished interior dimensions and the scheduled window and entry openings.
- **AI proposal** — Count full window openings separately from the entry door. Leave compass orientation open.
- **Derived** — Multiply each width by its height, then sum the window areas for each face.
- **Review** — Confirm climate, orientation, envelope properties, air leakage and equipment performance before modeling.
