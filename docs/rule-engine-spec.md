# Rule Engine — MVP specification

[Product intent](intent.md) · [Home DSL](dsl-spec.md) · [Home Design Engine](spec.md) · [Interactive examples](workflow.html) · [County sources](monterey-checks.md)

## Concerns and limits

- **Design acceptance and building approval are different decisions.** The engine decides whether to keep an edit. A regulatory warning cannot block editing or draft export. No result certifies a home.
- **Site data is optional.** An unknown site leaves some checks unresolved. Keep the remaining checks useful.
- **The roof code reference needs confirmation.** The [county evidence guide](monterey-checks.md#mc08--roof-fire-classification) records a residential section-number discrepancy. Keep that branch unresolved until confirmed.
- **Extracted rules may omit exceptions.** A generated constraint can run in preview only. Five hardcoded checks form the active MVP policy.

## 1. What the engine does

For every proposed home, answer two questions. **Can the editor keep this change? What should the designer check next?**

A policy is a versioned collection of checks. The team translates selected provisions into functions and supplies their sources. The same evaluator runs those functions on each design. It never changes a dimension, selects a material or writes a design to storage.

```mermaid
flowchart TD
    H[Home model and selected materials] --> G[Check fixtures and openings]
    P[Active policy] --> G
    G -->|Invalid geometry| B[Reject edit and explain conflict]
    G -->|Valid geometry| S[Compare roof and foundation evidence]
    L[Optional site and evidence] --> S
    P --> S
    S --> A[Accept edit with results for each check]
    A --> O[Home Design Engine refreshes all outputs]
```

**Example.** A designer moves a window over a door. MC04 rejects the move and highlights both openings. The saved plan and report stay unchanged. The designer moves it clear of the door. The editor accepts the move even if MC07 still needs a foundation plan. The new report explains which evidence is missing.

## 2. Boundary between the engines

Both engines run in the same local Python service. The browser uses the [existing API](spec.md#54-implementation-reference).

| Owner | Responsibility |
| --- | --- |
| Home Design Engine | Parse DSL or apply a visual command. Resolve IDs, dimensions, catalog selections and site references. Enforce the fixed shell, positive sizes and valid syntax. Supply candidate geometry, including any lost opening hosts. |
| Rule Engine | Check the candidate against the active policy. Return an edit decision and per-object results. Expose a separate read-only draft preview. |
| Home Design Engine | Keep or discard the candidate, update both editors together and generate documents from the accepted model and its matching results. |
| Regulation importer | Extract candidate terms, preserve source passages and store draft revisions. It cannot change the active policy. |

Evaluate the **proposed state** after additions, moves, resizing, deletions, undo, redo and DSL edits. Evaluate a batch once as a whole. Deleting a wall must expose any orphaned openings. No separate rules for mouse and keyboard input.

## 3. Input and output contract

### Inputs

| Input | Contents |
| --- | --- |
| Home | Candidate ID, template and catalog versions, finished interior, wall faces, hosted openings, fixture footprints, roof assembly and module support schedule |
| Site, optional | Site version, jurisdiction, placement, orientation, datum, fire designations and foundation schedule |
| Evidence, optional | Versioned documents, pages, assembly details, connection records, approval scope and stated tolerances |
| Active policy | Server-selected ID and version. Each check declares its ID, version, scope, required facts, applicability, source, verification status and whether it can reject an edit. |

Use stable element IDs and integer micrometres. Convert measurements before comparisons. Use unrounded values at boundaries. Scope can be house, land or both. No land-only check is required yet.

### Decision and results

Return one decision, `accept` or `reject`. Return a result for each evaluated check and affected object or pair. Sort by rule ID and then object IDs. Report all independent geometry conflicts together. Skip regulatory comparisons for rejected geometry.

| Result | Meaning | Effect |
| --- | --- | --- |
| `block` | Geometry violates an editor invariant | Reject the entire candidate. Explain the conflict in the editor. |
| `warning` | Evidence shows a mismatch against an applicable criterion | Accept. Highlight the affected item and describe a correction. |
| `unresolved` | Applicability, required facts or evidence are uncertain | Accept. Name the missing evidence and who can supply it. |
| `pass` | The applicable check is satisfied | Accept. Regulatory passes require verified rules and matching evidence. |
| `not_applicable` | Known facts explicitly exclude this check | Accept. Record the reason. |

A provisional mismatch can raise an **unverified warning**. A favorable comparison against an unverified rule remains unresolved. Unknown applicability always stays unresolved. Missing evidence is never equivalent to zero. When the evaluator itself fails, return an error, retain the prior revision and offer retry.

Example response from a synthetic roof test, shortened to one result.

```json
{
  "candidateId": "home-7/edit-12",
  "siteVersion": "site-2/v3",
  "evidenceVersion": "docs-5",
  "policyVersion": "monterey-mvp/v1",
  "decision": "accept",
  "results": [{
    "ruleId": "MC08",
    "ruleVersion": 1,
    "objects": ["roof-R1"],
    "status": "warning",
    "verified": false,
    "observed": "Class B",
    "required": "Class A",
    "source": "MCC 18.02.050 / CBC 1505.1.1",
    "evidence": ["assembly-12"],
    "missing": [],
    "message": "The selected assembly is rated B. This example site calls for A.",
    "nextAction": "Review the site classification and select an assembly with matching evidence."
  }]
}
```

Use the candidate, site, evidence and policy versions together to identify a run. On acceptance, bind the run to the accepted design revision. Discard late responses. Recompute after site, evidence or policy changes even when the design text is unchanged. An older report keeps its original references.

## 4. Active MVP checks

### House geometry

These are product constraints. The editor identifies the affected objects, highlights them in plan and DSL, and offers a correction. Edge contact is allowed.

| ID | Check | Reject when |
| --- | --- | --- |
| MC02 | Fixture containment | Any portion of a fixture footprint lies outside the finished interior, or a wall-mounted fixture exceeds its host face or loses its host. |
| MC03 | Opening containment | The host wall is absent or the opening extends outside its face. Compare offset, offset plus width, sill and sill plus height with the wall limits. |
| MC04 | Cutout overlap | Two cutouts on the same wall overlap by a positive distance both horizontally and vertically. Include door–door, window–window and door–window pairs. Swing arcs alone do not count. |

MC04 compares only openings with valid hosts. If an opening fails MC03, avoid reporting speculative overlaps for it. Fixture collisions already disallowed by the editor remain enforced by the Home Design Engine.

### House and land

Use [the Monterey County evidence guide](monterey-checks.md) for primary references and applicability limits. These two checks flag discrepancies in supplied records. Professional review and field inspection remain separate.

**MC07 — Foundation and anchorage.** [Source and fields](monterey-checks.md#mc07--foundation-and-anchorage-compatibility)

1. Check the foundation drawing covers this module and site. Require a common datum, placement and orientation before comparing coordinates.
2. Transform each support into site coordinates. Match support and anchor IDs, connection types and referenced details. Compare offsets with the engineer’s stated tolerance. Equality is within tolerance.
3. Warn on incompatible connections, excessive offsets or a missing connection in a complete schedule. Incomplete schedules, unknown tolerances and stale engineering evidence stay unresolved. Never calculate load capacity from the drawings.
4. Identify the connection on the support diagram. Reference its drawing and review task. Do not invent hardware for the materials list.

**MC08 — Roof fire classification.** [Source and fields](monterey-checks.md#mc08--roof-fire-classification)

1. Establish the applicable code path, fire zone, exceptions and additional fire requirements using the cited evidence guide. Treat unknowns as unresolved. Never default to the least restrictive class.
2. Match the selected covering, deck, underlayment, layer order and slope to the documented configuration. A substituted layer outside that evidence invalidates the comparison.
3. Compare the evidenced class with the applicable minimum. A ranks above B, which ranks above C. Warn if the documented class is too low. A material name alone supplies no rating.
4. Attach the result to the roof schedule, related material and review task. A warning never automatically substitutes a different assembly.

## 5. Draft constraint preview

A user imports a text PDF or pastes a passage in the [Regulations panel](spec.md#generate-draft-constraints-from-regulations). The importer extracts a subject, measurement, comparison, threshold, unit, conditions, exceptions and source location.

- Limit previews to supported length and area facts and the operators `<`, `<=`, `>` and `>=`. Reject mismatched dimensions. Report unsupported text, unresolved cross-references and unreadable pages.
- Run a selected draft against an accepted snapshot. Return the draft ID, draft version, snapshot ID, observed value, difference and explanation. Label each comparison **Unverified preview**. Never issue an edit decision or a regulatory pass from a draft.
- Keep edits to the draft versioned with the original passage. Preview cannot change active results, exported documents, the policy or the home. No execution of uploaded code or automatic promotion.

### Follow a regulation from document to preview

The home DSL describes **what exists**. A constraint describes **what to compare**. For the MVP, the extractor produces a small record of fields. It cannot generate executable code.

Example passage for testing only — “Each studio must have a finished width of at least 2.1 m.”

| Field | Example |
| --- | --- |
| Applies to | Rooms marked as studios |
| Measurement | Finished width |
| Comparison | At least 2,100 mm |
| Evidence | Original sentence, document name and page or text range |
| Review status | Unverified |

The preview reads a width of 2,050 mm and shows a **50 mm shortfall**. At 2,100 mm the example minimum is met. If room use is unknown, the result is **unresolved**. The preview explains the missing fact. Editing the room reruns the comparison. Editing the draft creates a new draft version and preserves the source passage.

**Proposed extraction method.** Start with a local parser for the supported length and area comparisons above. Report unsupported passages. Keep the same draft fields if an AI extractor is introduced later. AI use for extraction remains undecided. The MVP has no automatic path from a draft to a built-in rule.

### Design direction beyond the MVP — from a goal to evidence

A designer can ask for “enough ventilation” without knowing every possible solution. Preserve that goal even if only one way to test it is known. A **path** is a specific way to demonstrate part of the goal under an applicable provision. The [ten-jurisdiction study](research/rego/README.md) compares paths. None adds an active MVP check.

```mermaid
flowchart TD
    G[Goal and project context] --> A[AI suggests applicable sources and options]
    A --> R{Reviewer confirms scope and method?}
    R -->|No or unclear| U[Record open question and owner]
    R -->|Yes| P[Reviewed path with evidence requirements]
    P --> D[Propose a design variation]
    D --> F[Measure model or collect external evidence]
    F --> C[Evaluate reviewed checks]
    C -->|Shortfall| D
    C -->|Missing evidence or judgment| U
    C -->|Meets this test| E[Record exactly what was demonstrated]
```

**Example goal record** for a future assistant, separate from the home DSL. This illustrates the information to retain. It cannot execute.

```yaml
goal: Provide adequate outdoor air
scope: dwelling H1
source: Minnesota Rules 1322.0403, subp. 2, R403.5.2–3
path: equation, continuous airflow for one hour
requires: [conditioned_area, bedroom_count, supported_hourly_airflow]
proposals: [revise operating schedule, investigate another ventilation unit]
open_question: Does the design deliver the required airflow every hour?
reviewer: HVAC professional
status: unresolved
```

1. **Interpret.** AI may locate provisions, identify exceptions, propose paths and list missing facts. Preserve source text, jurisdiction, edition, project type, alternative methods and assumptions. If no authoritative criterion exists, ask the reviewer what demonstration is acceptable. Never manufacture a threshold.
2. **Explore.** Evaluate proposed changes on isolated copies. A search tool can compare a finite catalog or solve dimensional constraints. AI can propose a different strategy after a shortfall. Limit retries and return alternatives with tradeoffs. Exhausting the search leaves an open question. It cannot establish impossibility.
3. **Verify.** Require a reviewed method and versioned inputs. Combine mandatory checks within a path. Accept alternatives only where the source allows them. A failed prescriptive path may still allow engineered review. Track evidence against the design revision and invalidate affected conclusions on edits. Keep professional decisions attributable to their reviewer.
4. **Explain.** Report the exact scope of the result. For the [Minnesota example](research/rego/systems.md), 39 cfm misses the continuous minimum by 1 cfm. At 40 cfm the modeled hour meets that target. Other hours, system balance and installed performance remain separate questions. Regulatory shortfalls remain advisory.

**Where Rego fits.** Keep Python for the five MVP checks and preparation of geometry, unit conversions and evidence. A future OPA adapter can replace individual policy functions behind the section 3 contract. [Tested Rego examples](research/rego/routes.rego) cover a formula with a minimum and finding one window satisfying every dimension. Rego can evaluate already supplied facts without Python. It has no built-in interpretation of legal prose or physical performance. Use a geometry library, solver, simulation or professional assessment where the inputs require one.

Before adopting OPA, compare the same fixtures in Python and Rego for results, local startup, edit latency and the cost of changing one jurisdiction independently. Pin policy and input versions, disallow external or nondeterministic built-ins and reject incomplete responses. Missing evidence yields an explicit unresolved finding. An undefined policy response is an evaluator error. Never execute AI-generated Rego or promote a preview automatically.

## 6. Acceptance tests

| Case | Expected behavior |
| --- | --- |
| All three templates, no site | Valid baseline geometry opens. MC07 and MC08 identify missing site facts. Saving and draft export remain available. |
| Equivalent edits | The same final model from DSL and canvas yields identical decisions and results apart from request identity. |
| Boundary cases | An edge-touching fixture fits. Moving it 1 µm beyond the boundary blocks. Repeat for opening limits. |
| Overlap and deletion | Same-wall cutouts touching at an edge or separated vertically are allowed. Positive overlap blocks. Removing a host alone blocks. Removing it and its openings together leaves no orphan. |
| Multiple conflicts | Report independent violations together. No partial update or stale material counts survive a rejected batch. |
| Foundation | Check exact tolerance, excess offset, incompatible anchor, incomplete schedule, missing datum and changed placement. Distinguish mismatch from missing evidence. |
| Roof | Exercise a controlled B-to-A policy change, an unverified favorable comparison, missing fire area and a deck substitution. Only the controlled verified fixture can pass. |
| Change site | Swap the site without modifying the home. Both site comparisons refresh. House-only results stay identical. |
| Preview isolation | Correct a draft and rerun it. Confirm active report, plan, quantities and instructions stay unchanged. |
| Ordering and failure | Deliver an old result after a newer one and simulate an evaluator failure. Neither overwrites the latest accepted work. |

Use pytest for pure comparisons and policy fixtures. Use Playwright for edit decisions, highlights, preview isolation and exported report consistency. Keep the policy hardcoded for this MVP. A general rule language, automatic legal interpretation and permit approval remain outside scope.
