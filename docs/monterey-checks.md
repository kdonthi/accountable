# Monterey County design checks

[Back to the MVP spec](spec.md#active-mvp-checks)

The two regulatory checks below compare a proposed design with documented requirements. Neither determines permit eligibility. They apply to the unincorporated county example. Confirm the review path, code edition and parcel before relying on a finding.

## MC08 · Roof fire classification

**Question.** Does the proposed roof assembly have evidence for the exterior fire classification required at this location? A floor plan or the word “steel” alone cannot answer this. This check concerns roof covering classification, not an hourly rating for a wall or ceiling.

### Where the requirement comes from

| Source and exact locator | Operative words | MVP interpretation for a new building |
| --- | --- | --- |
| [County Code §18.02.050, amended CBC §1505.1, Ordinance 5442 p. 23](https://mcclibraryfunctions.azurewebsites.us/api/ordinanceDownload/16111/1403004/pdf#page=23) | “minimum Class “B”” | Under the Building Code path, use B as the baseline. Check for stricter requirements. |
| [Same section, §1505.1.1 and exception, p. 23](https://mcclibraryfunctions.azurewebsites.us/api/ordinanceDownload/16111/1403004/pdf#page=23) | “at least Class A” | Very high fire hazard severity zones require A under this provision unless its exception applies. Confirm the exception before applying it. |
| [Same section, §§1505.1.2 and 1505.1.4, p. 23](https://mcclibraryfunctions.azurewebsites.us/api/ordinanceDownload/16111/1403004/pdf#page=23) | “also comply with Section 705A” | Check state responsibility area provisions, including the moderate-zone exception, and additional wildland–urban interface requirements. Route these additional checks to review. |
| [County Code §18.02.5.040, amended CRC §R902.1.3, p. 25](https://mcclibraryfunctions.azurewebsites.us/api/ordinanceDownload/16111/1403004/pdf#page=25) | “all other areas” and “at least Class B” | The residential amendment specifies B in that category. The [published 2025 CRC §R902.1](https://gocodebook.com/library/us/ca/ca-residential-code/chapter-9-roof-assemblies/section-r902-fire-classification) places the corresponding category at R902.1.2. Confirm this cross-reference with the county before automating that branch. |

Both county roofing sections also refer to [Chapter 18.09](https://gocodebook.com/library/us/ca/monterey-county/title-18-buildings-and-construction-1/chapter-18.09-fire-code-12). Record the applicable fire authority and any additional requirements. Do not infer a complete site determination from these excerpts.

### What the architectural document must specify

- **House** — Roof ID, covering product, deck or substrate, underlayment, layer order, slope and referenced assembly detail. Associate an evidence ID with that exact configuration.
- **Evidence** — Document and page, tested or listed configuration, class and limitations, or documented alternative basis. The county amendment to §1505.1 references ASTM E108 or UL 790 where listing is required. The engine compares entered evidence fields. It cannot authenticate a certificate or infer a rating from an isolated material.
- **Land** — Parcel or scenario ID, code path, fire hazard designation, state responsibility and wildland–urban interface status, source map/date, applicable exception decisions and fire review status.

**Example.** Assume a confirmed Class A requirement. A specified Class B assembly triggers a warning. Selecting a documented matching Class A assembly clears the class mismatch. If the designer substitutes a different deck outside the listing, the evidence no longer matches. Show **unresolved**, identify the changed layer and request matching evidence. Keep the old listing in history.

The roof schedule and plan PDF show the assembly ID, specified layers, evidence and classification. The bill of materials references the same products. Draft instructions cite the assembly detail and identify inspection points. Field inspection must establish what was actually installed.

## MC07 · Foundation and anchorage compatibility

**Question.** Does the site-specific foundation plan support the exact module revision being proposed?

[County Code §18.02.010, Ordinance 5442 p. 22](https://mcclibraryfunctions.azurewebsites.us/api/ordinanceDownload/16111/1403004/pdf#page=22) adopts the “2025 California Building Code”. The following technical requirements come from that incorporated code. Confirm its applicability to the project.

| Incorporated provision | Operative words | Evidence to compare |
| --- | --- | --- |
| [CBC §3114.8.1, Foundations and supports](https://gocodebook.com/library/us/ca/ca-building-code/chapter-31-special-construction/section-3114-intermodal-shipping-containers) | “supported on foundations or other supporting structures” | Module support layout and reactions against the foundation drawing, referenced site and design basis. |
| [CBC §3114.8.1.1, Anchorage](https://gocodebook.com/library/us/ca/ca-building-code/chapter-31-special-construction/section-3114-intermodal-shipping-containers) | “continuous load path” | Module anchor schedule against the corresponding foundation connections and engineering details. |

The [county factory-built housing guidance](https://www.countyofmonterey.gov/government/departments-a-h/housing-community-development/permit-center/factory-built-and-manufactured-housing) describes how module loads connect to site-built work. Use it to identify evidence. The subsection citations above supply the code basis.

- **House** — Module revision, support IDs and coordinates, anchor types and connection detail IDs. Reference engineer-supplied reactions, units and load cases.
- **Land** — Site ID, geotechnical reference, foundation plan revision, foundation support and anchor schedule, placement, orientation, datum and documented tolerances.
- **Comparison** — Transform support locations into the same coordinates and units. Match each required support and anchor to the plan. Flag missing connections in a complete schedule, incompatible types or offsets beyond documented tolerances. If a schedule, tolerance, datum or engineering basis is missing, mark the affected comparison unresolved. Never guess tolerances or infer capacity from soil type.
- **Example** — Moving the home while keeping the original foundation can put anchor A2 outside its specified tolerance. Highlight A2 on the support diagram. Moving an interior fixture does not move A2. If the engineering record no longer covers the design revision, request review.

Show the support diagram, schedule and drawing references with the design. Count documented connections only. Do not generate footing sizes, anchor specifications or load capacities from the template. Engineering review covers load paths, ground conditions and design adequacy. Inspection confirms installed locations and connections.

## What cannot be cited as county law

MC02–04 are editor geometry rules. Their precise definitions live in the [Rule Engine spec](rule-engine-spec.md#house-geometry). No county provision was established for those exact algorithms. The fixed shell is a template choice. These distinctions should also appear in the report.
