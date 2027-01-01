# Three policy tests for compact homes

[Rego research](README.md) · These are proposed test cases for the cited editions. Confirm the applicable edition and code path before using a rule on a project. A passing subcheck covers only its stated scope.

## Seattle, Washington — Can a person get out of the bedroom?

For a new above-grade sleeping room under the [2021 Seattle Residential Code, R310.1–R310.1.1](https://www.seattle.gov/documents/Departments/SDCI/Codes/SeattleResidentialCode/2021SRCChapter3.pdf#page=48), require at least one operable rescue opening. It must lead directly to a public way or through a yard or court with a clear route at least 36 in wide to a public way. Basement exceptions need their own branch.

For a window, [R310.2.1–R310.2.4](https://www.seattle.gov/documents/Departments/SDCI/Codes/SeattleResidentialCode/2021SRCChapter3.pdf#page=49) requires an opening at least 20 in wide and 24 in high, with its clear bottom at most 44 in above the floor. Net clear area must reach 5.7 ft², reduced to 5 ft² for grade-floor openings. Under a deck, porch or cantilever, also check full operation and a clear path at least 36 in high and wide and at most 60 in long.

- **Test** — A 20 × 36 in rectangular clear opening gives 5 ft². It meets the grade-floor area threshold only. Cutting that size hole in the steel says nothing about the clear area after installing the frame.
- **Boundary** — Rego can require one candidate per room that meets every applicable test. Geometry supplies the clear route. Product data supplies actual operating dimensions. A reviewer confirms grade classification and operability. Missing evidence for the sole candidate leaves the result unresolved.

## New York City — Can the alarms be placed and powered correctly?

In a single-story R-3 dwelling using smoke alarms, the [2022 NYC Building Code, §§907.2.11.1–.7](https://home4.nyc.gov/assets/buildings/codes-pdf/cons_codes_2022/2022BC_Chapter09_FireProtectionWBwm.pdf#page=33) requires coverage inside each sleeping room and outside within 15 ft of its door. Test these interacting requirements separately.

- A photoelectric alarm normally needs 6 ft horizontal separation from a permanent cooking appliance and 3 ft from a bath or shower room opening. Each spacing rule has an exception if it would prevent required placement. Separately, the 20 ft exclusion measured along a horizontal flow path from fixed cooking equipment requires an 8th-edition UL 217 listing for an alarm within it. A spacing exception alone cannot resolve this.
- Feed required alarms through permanent wiring on a dedicated circuit or an unswitched power or lighting branch, with only overcurrent disconnection. Require battery backup unless an integral-strobe alarm has emergency or standby power. Multiple required alarms must sound together. Listed wireless interconnection can qualify.
- **Test** — At 7 ft horizontal separation and a 9 ft flow path, a photoelectric alarm clears the 6 ft test. Missing listing evidence still leaves the 20 ft test unresolved.
- **Boundary** — Rego combines device, circuit and listing facts. A geometry service measures flow paths and seeks alternate placements. A reviewer confirms exceptions and field audibility with doors shut. A building fire alarm system under §907.2.11.7 needs a separate path.

## Unincorporated Boulder County, Colorado — Does the wildfire perimeter cover the whole design?

For a new home in Wildfire Zone 3, [county bulletin B37, effective July 1, 2026, R390.2 and R390.4.12–.12.1](https://bouldercounty.gov/property-and-land/land-use/building/building-publications/ignition-resistant-construction-b37-effective-20260701/) retains the immediate perimeter requirement despite the broader defensible-space exemption. Under the gravel option, require a weed barrier plus gravel or crushed rock at least ¾ in in diameter and 2 in deep. Cover beneath decks and unenclosed floors and extend at least 5 ft beyond walls and projecting driplines. Noncombustible surfaces such as poured concrete can qualify instead. Check separately for completed approved mitigation plans, Wildfire Partners certification and stricter site conditions.

- **Test** — A strip extending 5 ft from a straight wall leaves only 3 ft beyond a 2 ft overhang. Flag the exposed strip even if excess gravel elsewhere gives the correct total area.
- **Boundary** — GIS supplies the governing zone, using the stricter conditions for a building crossing zones. Geometry computes the uncovered area after combining qualifying surfaces. Rego evaluates material limits and coverage. A reviewer verifies alternative approvals and installation evidence.
