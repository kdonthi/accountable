---
name: home-diagrams
description: Generate linked conceptual site, floor and street elevation SVG drawings from a residential brief. Use for housing layout studies and independent reconstruction tests, not engineered or permit-certified drawings.
---

# Home diagrams

Keep one model for the three schematic views. Use the supplied brief and authorized observations only. Treat missing site measurements as unknown. If the task calls for a reconstruction, record guesses separately from observations and document conflicting sources. Never claim inspection, compliance or approval.

## Blind reconstruction

For a benchmark, the coordinator must start a new generator with no conversation history. Give it only this skill, anonymized independent facts, the output contract and an empty output directory. Do not include the address, reference drawings, training examples, previous runs, scores or archive links. If already exposed, do not act as the blind generator. Use an isolated workspace when possible. Workers must not look up the property or read other workspace files. Report any contamination. The evaluator alone reads reference materials after freezing. Preserve failures and skip unverifiable comparisons.

## Data contracts

Use feet and square feet internally for this study. Use a street observer's left and right, with the street at the bottom. Store case ID, units, source, observed facts, disputed values, decisions, estimated dimensions, placements, openings and roof parameters in a JSON model. Declare origins. Reuse geometry for every projection. Keep a renderable drawing separate from professional conclusions.

| Template | Required model fields | Derive |
| --- | --- | --- |
| C101 Site | parcel outline, front edge, home placement, building footprint, garage size and placement | boundary dimensions, front offset, street label and separate structures |
| A101 Floor | footprint, room regions, access, doors, windows and fixed fixtures | plan dimensions, room labels, openings, area and circulation |
| A102 Street | shared facade, opening offsets, widths, sills and heights, wall height, roof type and rise | project street face, openings and roof silhouette |

Use an uncluttered title block with ID, title, units, assumptions and research-only status. Do not fabricate orientation. For unsupported systems list missing inputs instead of adding plausible engineering details.

## Frozen prediction

Record predicted fields separately for evaluation. Under expected use bedrooms, baths, stories, area, lot, garage (Detached/Attached), fireplace and patio (room names), width and depth (maximum dwelling spans excluding open porches), front (wall distance), garageSide and bedroomSide (Left/Right/Mixed), entry (Left/Center/Right third), shape (Rectangle/Stepped), garageZone, kitchenZone and livingZone (Front/Rear by center), roof (Flat/Gable/Hip/Shed). Use null for unknowns. Include all assumptions.

Validate dimensions, overlaps, access, XML, cross-view alignment and repeatability. Freeze input, model, generator, predictions and SVG files with SHA-256 before any comparison. Never update this run from evaluation. A change after disclosure is a separate practice run.
