# Three state code examples for compact homes

These examples test policy expressiveness. Confirm the permit date, applicable edition, local amendments and project classification before using a rule. The checks below cover individual provisions only.

## Minnesota · Whole-home mechanical ventilation

[Minnesota Rules 1322.0403, subpart 2, R403.5.1–5](https://www.revisor.mn.gov/rules/1322.0403/) exempts alterations to existing buildings. Confirm how the project is classified even if the container itself is used.

- **Formal rule.** On the equation path, total outdoor airflow in cubic feet per minute (cfm) is `T = 0.02 × conditioned ft² + 15 × (bedrooms + 1)`. Include basement and conditioned crawl space. Continuous airflow must average at least `max(40, T / 2)` cfm each hour. The table starts at 1,000 ft². Above 6,000 ft² or six bedrooms the equation is required.
- **Test.** At 300 ft² with one bedroom, T is 36 cfm. Continuous flow averaging 39 cfm misses its independent floor by 1 cfm. At 40 it meets that one check. Do not infer a negative intermittent demand or certify the whole system.
- **Boundary.** Rego can calculate both targets. Supply conditioned area from finished geometry and hourly averages from a documented operating schedule or measurements. An HVAC reviewer verifies assumptions, system balance and equipment evidence. Fan nameplate capacity alone leaves delivered airflow unresolved.

## Washington · Shower clearance after finishing

[WAC 51-56-0400, §408.6](https://app.leg.wa.gov/WAC/default.aspx?cite=51-56-0400) requires both 900 in² of finished interior and room for a 30-inch diameter circle. Measure at threshold-top height tangent to the threshold centerline. Maintain clearance through at least 70 inches above the drain outlet.

- **Test.** A 28 × 36 inch interior provides 1,008 in² yet fails the circle check. A ceiling or duct enclosure can also narrow an otherwise adequate stall higher up.
- **Boundary.** A geometry library checks the finished volume, accounting for permitted valves, shower head, soap dishes, shelves, safety bars or rails and accessible folding seats. Rego combines the two tests and routes exceptions. Confirm ICC/ANSI A117.1 designs separately. Receptors at least 30 inches wide and 60 inches long have a specific area and dimension exception. A reviewer must verify which exception applies.

## Oregon · Receptacles serving exterior platforms

[Oregon’s electrical code program](https://www.oregon.gov/bcd/codes-stand/Pages/electrical.aspx) lists the 2026 edition effective October 1, 2026. [OESC Table 1-E, §210.52(E)(3), page 6](https://www.oregon.gov/bcd/codes-stand/Documents/26oesc-table1-E.pdf#page=6) covers balconies, decks and porches within 102 mm horizontally of the dwelling. Each needs access to at least one receptacle no higher than 2.0 m above that platform’s walking surface.

- **Test.** An at-grade deck of 1.8 m² qualifies for the exception to adding a receptacle. At exactly 1.9 m² that exception ends. Above grade, a deck or porch up to 304 mm deep qualifies, measured from the wall exterior to the framing member’s exterior. Neither exception names balconies.
- **Boundary.** Geometry supplies platform type, grade relation, dimensions and candidate outlet heights. Rego checks each platform against its eligible outlets. An electrical reviewer verifies accessibility and any ambiguity between rounded metric and imperial code values. Check protection and wiring separately.
