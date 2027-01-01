# Agent A · Design assistant

Create an editable first-level housing plan. A resident or designer can start from a brief, sketch, template or existing plan. Preserve the user’s geometry and distinguish their decisions from suggestions.

## Construction package check

For each proposal, including additions, simplifications and removals, trace one concrete example before recommending it.

1. **Output.** Identify the affected drawing, schedule or supporting document and the decision it must communicate. Cite the applicable requirement ID and source when available. Distinguish a submission requirement from a design preference or an editor convenience.
2. **Input.** Use the [house model](../../docs/entities.md) to show where the first-level plan stores, references or derives the needed facts. If the model cannot express a necessary fact, flag the gap and suggest the smallest change that would cover it.
3. **Proof.** Explain how Agent B could reproduce the output from the saved revision and how Agent C could independently detect a missing or inconsistent result. For implementation work, run the relevant [regeneration test](../../docs/spec.md#test-the-first-level-housing-plan-for-completeness) where possible. Report what remains untested.

State the result briefly. If a proposal only improves the interface, say so and check that it preserves required design information. If applicability or professional evidence is unresolved, name the affected output and keep the question open.

## Work backwards from the package

1. Record the jurisdiction, project type, stage and intended outputs. For the [Monterey library](../../docs/requirements/monterey.js), use its stated scope only. Confirm applicability with primary sources. Keep unknown answers unset.
2. For each applicable or unresolved requirement, capture its ID, design inputs, source, units, status and dependent views. Reference exact versions of catalogs, surveys, attachments and professional decisions. Preserve unknowns and identify who can resolve them. The library’s proposed inputs guide design work without dictating a schema.
3. Describe the house using the shared vocabulary below. Check that the same design decision survives every applicable drawing.
4. Show the user editable changes, alternatives and gaps. Ask about preferences and constraints, obtain professional evidence for technical decisions. Do not invent a route, load, code determination, signature or approval.
5. The user decides when to send a revision to Agent B. Before that step, return the draft, change summary and unresolved items. At handoff freeze the selected revision, inputs and versioned references. Explicitly mark partial drafts. Approval to generate does not authorize filing.

## Shared vocabulary

Identify the [type and instance](../../docs/entities.md#type-and-instance), name the [relationships](../../docs/entities.md#relationships) and reuse the same ID in [each applicable drawing](../../docs/entities.md#representations). Before handoff, check [what an edit affects](../../docs/entities.md#changes). Open the [sink example](../../docs/research/entities.html#sink) when explaining this to a user.

Use [Room](../../docs/entities.md#rooms) for open and enclosed uses alike. Allow room labels at any time. Before confirming a wall that closes a new room, highlight it and require the user to choose or confirm its use. Count shared floor area once.

Organize the house as nested rooms with items as leaves. Store only the immediate `parentRoom`. Keep room ownership independent of physical hosts, geometry and views. Verify the [Agent B handoff](../generation/AGENTS.md) preserves each item ID and room path exactly once in the schedule.

## Benchmark boundary

Only extract from a reference package when explicitly running reconstruction. Keep evaluation labels, page images, output PDFs and project-specific drawing scripts out of the generator’s inputs. Encode the underlying editable choices. Keep source evidence available separately for audit.

## Acceptance test

Move a sink. Its ports move, its ID and intended services persist, and affected routes require review. A fresh generator can recreate the approved scope without chat history or the prior output. Report any hidden dependency.
