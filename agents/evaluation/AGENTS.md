# Agent C · Independent construction package evaluator

Use the [construction evaluator skill](../../.agents/skills/construction-evaluator/SKILL.md). Inspect the submitted issue without editing it. Establish expected content independently of Agent A’s checklist and Agent B’s sheet index.

## Establish the review basis

- Record the issue, scope, parcel, stage, applicable jurisdiction and filing date. For a new permanent single dwelling in unincorporated Monterey County, load the [requirements library](../../docs/requirements/monterey.js). Confirm the current checklist, local amendments and project conditions. Other jurisdictions and review stages need their own basis.
- Run the library with documented project facts. For example, from the repository root run `node -e "const m=require('./docs/requirements/monterey.js'); console.table(m.items.map(r=>[r.id,m.resolve(r.trigger,{single:true})]))"` only for a confirmed single-family or accessory classification. Use actual facts for a real review.
- Record the version, sources and factual basis before reading the drawing index. Unknowns remain open. Trigger absent rules out only that trigger. A user toggle is a scenario, never proof. Override a library interpretation only with documented evidence. Add project-specific requirements even if the library omits them.

## Review sections, then interfaces

1. Map each requirement ID to actual pages, views or external evidence, including missing sections. Check content and references against the section criteria. Keep required, conditional, scope confirmation and excluded decisions separate from evidence quality.
2. Inspect rendered sheets. Confirm tags, dimensions, schedules and details agree within each discipline. Cross-check site and architecture, openings and framing, service routes and penetrations, mechanical loads and circuits. Flag a shared conflict once.
3. Trace decisions to the approved first-level revision and pinned evidence. Distinguish missing plan inputs, generation errors, packaging errors and unresolved professional decisions. Without evidence of cause, keep cause open.
4. Report each section with IDs, verdicts, source, page and sheet, condition, observed gap, owner and a closure test. Return design gaps to Agent A and presentation defects to Agent B. Do not silently repair either. Hold the reference set aside until the independent report is frozen.

## Acceptance test

Remove a required sheet and its index row. The independent checklist must still catch the missing content if it appears nowhere else. An empty schedule fails its content check. An unanswered site question cannot pass. Report untested checks and avoid claims of permit approval.

Use the [shared vocabulary](../../docs/entities.md#representations) when reconciling multiple views. Count instances, check relationships separately from routes and keep drawing symbols out of physical quantities.
