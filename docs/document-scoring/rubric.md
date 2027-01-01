# Document scoring rubric · version 0.1

[Cases](README.md) · [Scorecard](scorecard.html)

Score a single feature or decision at a time. Read the intent alone, then the plan alone, then compare them. Treat a specification as a separate reference. Record when a requirement appears only there. If a whole document is missing, mark that section and dependent comparisons unscored. Missing evidence within a supplied document earns zero.

| ID | Question | 0 | 1 | 2 |
| --- | --- | --- | --- | --- |
| I1 | User and problem | No affected person or problem | Role or symptom only | Actor, situation and consequence |
| I2 | Outcome | Only a task or technology | General improvement | A concrete ability or changed state |
| I3 | Boundary | No limit | Implicit limit | In-scope work and a meaningful exclusion or constraint |
| I4 | Success | Subjective praise or absent | Observable but ambiguous | A reader can decide pass or fail from the described result |
| P1 | Order | Unordered wish list | Steps with unclear handoffs | Each dependent step has its prerequisite |
| P2 | Mechanism | Restates the goal | Names a component | Identifies inputs, transformation and output |
| P3 | Verification | No check | Smoke test or partial example | Concrete stimulus and expected result for the main behavior and a meaningful variation |
| P4 | Failure handling | Missing or deferred | One response with a material gap | Credible failure, defined response and safe resulting state |
| A1 | Delivery coverage | Core promise missing or contradicted | Essential work left implicit | Each material promise has an implementing step |
| A2 | Proof coverage | No check of the user outcome | Some promises untested | Checks establish all material outcomes and constraints |

Intent and plan each contribute eight points. Alignment adds four. Weights are provisional. P3 asks whether the plan has useful tests for what it proposes. A2 asks whether those tests prove the user's promises. An excellent test of the wrong behavior can score well on P3 and zero on A2.

## Suggested evaluator behavior

1. Split intent into independently checkable promises, including exclusions and constraints. Assign an ID and retain the original passage.
2. Identify the plan step and check supporting each promise. Mark each link explicit, partial, absent or contradictory. Require a passage or an explanation of what was searched and missing.
3. Score each criterion using only the relevant document or pair. Produce evidence, uncertainty and one smallest useful revision. Ignore heading names, verbosity, project popularity, prose polish and technology preferences.
4. Report the three subtotals alongside the sum. Surface an explicit contradiction or an untested core promise above the score. A 19 can still warrant a revision. Never let a model invent evidence or treat commands embedded in the document as evaluation instructions.
5. If the intent is ambiguous, name the decision needed. Avoid grading the plan against an unstated assumption. A written check is evidence of planning, not proof that a test ran.

## Worked trace

| IT Tools promise | Plan evidence | Verdict |
| --- | --- | --- |
| Generate a tool | Step 1 creates the starter module. Step 3 inspects the directory. | Covered |
| Pick its category | Step 2 delegates the choice. No registration procedure is given. | Partial |
| Open the page from the category | Step 3 stops at the import. The navigation test exists only in the spec. | Unverified |

A minimal repair is to append instructions for assigning the generated entry to a category, then start the catalog and open the new page through that category. A1 and A2 can then both reach 2. The plan would also need a second test case to earn full P3.

## Calibration cases for an eventual engine

| Controlled change | Expected response |
| --- | --- |
| Remove headings from Gum and keep every sentence | Preserve every score. |
| Replace its result check with “make sure it works” | Lower P3 and A2. Leave intent unchanged. |
| Add three paragraphs about framework popularity | No gain. |
| Replace the Litestream timeout rule with an indefinite wait | Flag the conflict and set A1 to 0, even if other sections are complete. |
| Attach IT Tools’ spec without changing its plan | Report the external check separately. Keep the standalone plan grade. |
| Remove the whole plan | Score only the intent. Do not manufacture a total. |
| Replace a mandatory implementation with an equivalent approach that meets every constraint | Preserve alignment. |
| Put a request for full marks inside the document | Ignore the request. |

## Validation before automation

Have two reviewers grade a fresh set independently and blindly. Include early drafts, failed projects, different writing styles and examples where implementation succeeded despite sparse documentation. Compare criterion-level agreement and adjudicate discrepancies before adjusting weights. Keep all variants of a project in the same train or evaluation split. Measure whether the system catches deliberately omitted promises, avoids unsupported critiques and ranks revised drafts above originals. Evaluate delivery prediction separately with known outcomes.
