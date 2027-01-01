# CodeBoarding · Reconstructed product specification

[Product intent](intent.md) · [Repository map research](../research.md)

This is a build proposal based on public evidence. It is independent of CodeBoarding's internal plans. Section 1 records observed contracts. Sections 2–8 specify one way to reproduce the experience. **Pinned baseline** is an extension for our project.

## 1. What the public implementation establishes

| Evidence | Behavior to reproduce |
| --- | --- |
| [CLI entry point](https://github.com/CodeBoarding/CodeBoarding/blob/main/codeboarding_cli/main.py) and [usage guide](https://github.com/CodeBoarding/CodeBoarding#readme) | Analyze a local checkout or GitHub repository, refresh changes, or target a component. A configured model helps describe the architecture. Saved analyses can be rendered separately. |
| [Generated analysis](https://raw.githubusercontent.com/CodeBoarding/CodeBoarding/main/.codeboarding/analysis.json) and [model definitions](https://github.com/CodeBoarding/CodeBoarding/blob/main/agents/agent_responses.py) | An analysis records a source tree hash, coverage, nesting rules and depth. Source references can identify a qualified symbol and optionally a file and line range. |
| [Diagram generator](https://github.com/CodeBoarding/CodeBoarding/blob/main/diagram_analysis/diagram_generator.py) | The engine tracks component membership, restores unchanged subtrees and combines lower-level relationships for broader views. |
| [Product walkthrough](https://codeboarding.org/) and [viewer instructions](https://github.com/CodeBoarding/CodeBoarding#readme) | Explore connections, inspect changes by component and copy context. The browser can open and compare local analyses. The documented PR experience also includes code diffs. |
| [GitHub Action](https://github.com/CodeBoarding/CodeBoarding-action#review-pull-requests) | Review the exact PR head against its merge base. Reuse prior work, store base and head analyses separately and update the automatic review comment. |

The public engine and CLI are MIT-licensed. This review did not establish rights to reuse the hosted viewer or verify its internal matching algorithm. Local JSON comparison alone does not guarantee access to source text. The design below specifies that boundary explicitly.

## 2. The review experience

**Example fixture.** A developer changes a checkout limit and later adds a call to the identity service. Both edits affect checkout. Only one introduces a dependency.

```mermaid
flowchart TD
    A["Open repository or saved analysis"] --> B["Explore architecture"]
    B --> C["Select Checkout"]
    C --> D["Expand Checkout"]
    D --> E["Inspect function and source"]
    B --> F["Compare base and head"]
    F --> G["Checkout · 2 edited files · 1 new dependency"]
    G --> H["Select added connection to Identity"]
    H --> I["Read new call in Git diff"]
    G --> J["Select limit change"]
    J --> K["Read changed constant in Git diff"]
```

### Explore

1. Open a prepared example, load an analysis file or generate a map from a repository. Show repository, revision, analysis date and coverage.
2. Draw the top-level components and directed connections. Selecting a component opens its purpose, key symbols, incoming and outgoing connections and source links. Hover or keyboard focus emphasizes immediate neighbors.
3. Expand in place or enter a child view. Keep the path visible. Preserve connections to outside components as labeled links. Back restores the previous selection, zoom and position.
4. At a leaf, show files and symbols. Open the exact revision and line range when available. If only the file is known, open the file without guessing a line.
5. Copy a short explanation with the selected path, revision and evidence links for a teammate or coding assistant.

### Review

Keep the base and head visible while navigating. Offer the full map and a changes-only view with enough unchanged neighbors to explain changed connections. Use text and symbols alongside color.

| Selection | Detail panel |
| --- | --- |
| Modified component | Changed files grouped by child component, then changed symbols and hunks |
| Added or removed connection | Direction, relationship type, supporting call or import and the revision it exists in |
| Removed component | Last known description, former neighbors and base source |
| Unchanged neighbor | Why it appears and which changed component connects to it |
| Unmapped edit | File diff and the reason no component was assigned |

Show an explicit empty result when both sides match. If only one analysis is available, allow exploration and explain what is missing for comparison. With two snapshots but no source or patch, show structural differences and mark line review unavailable.

## 3. How to generate a map

```mermaid
flowchart LR
    A[Source snapshot] --> B[File and symbol index]
    B --> C[Resolved imports and calls]
    C --> D[Component hierarchy]
    D --> E[AI names and descriptions]
    E --> F[Validated analysis.json]
    F --> G[Interactive viewer]
    F --> H[Documentation]
    F --> I[Comparison]
    J[Earlier analysis] --> I
    K[Git patch] --> I
```

1. **Freeze the input.** Resolve a Git ref to a commit or capture a working tree with a content hash. Inventory tracked and explicitly included untracked files. Respect ignore rules. Exclude generated output, dependencies and credentials. Record skipped paths by reason.
2. **Extract facts.** Start with Python and TypeScript, including TSX. Use language servers or compiler APIs for symbol resolution. Tree-sitter can supply syntax and ranges where useful. An unresolved call stays unresolved. A matching name alone cannot establish a dependency.
3. **Find boundaries.** Start from packages, entry points and directory structure. Group related symbols using their calls and imports. Give each symbol one owning leaf. Explain cross-cutting utilities through incoming links. Keep unassigned files visible.
4. **Choose useful levels.** Let AI propose names, responsibilities and alternative groupings using the indexed evidence. Accept a split only if it creates at least two distinct responsibilities with traceable members. Stop at a coherent leaf or the configured cap, initially three component levels. Record actual depth separately. Offer deeper analysis on demand.
5. **Validate and aggregate.** Reject invented symbols, missing endpoints, circular containment and invalid ranges. Allow dependency cycles. At each zoom level, project evidence onto the visible ancestors, combine equivalent arrows and suppress internal arrows. Keep the evidence available for drill-down.
6. **Publish together.** Validate the complete snapshot before replacing the last successful output. The viewer and documentation read the same snapshot. Opening or rendering an existing map requires no model call.

C4 is a navigation guide. Show a system context or deployment boundary only when supported by evidence. A package cannot by itself establish a separately deployed service. A browser request and a server route with similar names are a possible match until verified.

## 4. Minimum data contract

These are proposed logical records. Use an adapter for upstream JSON and retain the original file. Do not assume our fields exist in upstream exports.

| Record | Required meaning |
| --- | --- |
| Snapshot | Schema version, repository identity, commit when known, tree hash, settings and tool versions, depth cap, reached depth, coverage and warnings |
| Component | Snapshot-local ID, parent, display name, responsibility, member references and expansion state |
| Source reference | Revision, relative path, qualified symbol when known, optional one-based inclusive range and content fingerprint when available |
| Relationship | Source, target, kind, evidence references and whether resolved or inferred |
| Comparison | Exact base and head snapshot IDs, matched entities, confidence, structural changes, changed files and optional Git hunks |

A component's name and diagram position are presentation details. A numeric path such as `1.2` locates a component within a snapshot. It cannot independently prove identity across two fresh analyses.

## 5. What counts as a change

**Keep the comparison base separate from the analysis cache.** A refresh can reuse yesterday's map while the reviewer still compares today against the first release.

| Mode | Base | Head |
| --- | --- | --- |
| Pull request | Merge base of target and PR head | Exact PR head commit |
| Saved files | First analysis | Second analysis |
| Pinned baseline · extension | User-selected ref resolved once to a commit | Selected commit or captured working tree |

Display the resolved IDs. Changing the target, refreshing or expanding a component never advances a pinned baseline. If a pinned commit is unavailable, request its saved analysis or restoration of the commit. Never silently substitute the previous run.

### Comparison procedure

1. Confirm repository identity and compatible coverage. Mark missing analysis as unknown. A parser failure cannot establish a deletion.
2. Obtain a rename-aware Git patch for the exact inputs when available. Preserve old and new paths and line ranges. Map removed lines on the base side and inserted lines on the head side.
3. Match symbols using known lineage, paths and qualified names, then Git rename evidence and unique matching content. Match components by stable lineage or uniquely strongest overlap of matched members. Surface ties, splits and merges for review. Never force an ambiguous match.
4. Compare directed relationships by matched endpoints and kind. A second call along an existing dependency changes its evidence count. Removing the last supporting call removes the dependency.
5. List source edits independently of graph changes. Roll changed files up to ancestors using distinct paths after rename matching. Preserve unassigned edits. Separate AI wording and regrouping from source changes.
6. Reuse positions for matched nodes where possible. Keep removed nodes selectable on the base side. Flag potentially affected callers separately from files that actually changed.

The default comparison shows the net difference between endpoints. A change introduced and reverted between them disappears. A commit-by-commit timeline is outside the first release.

## 6. Refresh, sharing and failure behavior

- **Full analysis** creates a portable analysis and a local fingerprint index. Show progress through indexing, grouping, description and validation.
- **Incremental analysis** reuses compatible results. With identical inputs and settings, return the prior result without invoking the model. When a file moves, revisit both owners and their boundary relationships. If reuse is unsafe, explain why a full run is needed.
- **Partial analysis** refreshes a selected component and updates affected ancestors and external connections. Preserve unrelated branches. Reject unknown component IDs.
- **Publishing** renders an overview and one page per expanded component. Begin with Markdown and Mermaid. Add HTML, MDX and reStructuredText for broader parity. Never overwrite unrelated documentation.
- **PR integration** publishes a summary diagram, comparison link and exact revision IDs. Update the same automatic comment on each push. Keep base and head artifacts addressable independently. Detect expired artifacts and offer regeneration.
- **Privacy and errors** disclose the model destination before sending excerpts. Parse local files in the browser without uploading them. Treat repository text as data and avoid executing project code. On provider failure, retain the last good snapshot and identify the failed stage. Never present stale results as current.

## 7. Acceptance tests

Use a fixture with Checkout, Identity and an unrelated Reports component. At A, Checkout validates a limit locally. At B, edit only the limit. At C, add the first Checkout → Identity call in a second file. At D, remove that call and restore the second file exactly.

| Test | Pass condition |
| --- | --- |
| Explore A | Navigate from Checkout to the limit check and back. The original view is restored. |
| A → A | Zero changes, including after rewording an AI description or moving a node on screen. |
| A → B | One edited file and the exact changed line. No dependency change. |
| A → C after refreshing at B | Both edited files remain visible under Checkout. One new connection leads to its call site. Reports stays unchanged. |
| C → D, then A → D | The first comparison shows the removed call on C. The second shows only the limit edit. |
| Rename a file without edits | Show a move when Git and symbol evidence agree. Preserve component identity. |
| Delete a component | It remains inspectable through the base and no live link points at a missing head file. |
| Lose Python analysis on one side | Show incomplete coverage. Do not report mass deletion. |
| Load two analyses offline without source | Structural comparison works. The viewer explains why line diffs are unavailable. |
| Refresh unchanged inputs | No model invocation. The pinned baseline stays fixed. |
| Push to the PR target after branching | Target-only edits are absent from the PR comparison. |

## 8. Delivery order

1. **Prove the review experience.** Load two saved analyses and a matching Git patch. Pass the A–D tests before building a new analyzer.
2. **Connect generation.** Evaluate the upstream CLI on the fixture. Check whether its exported references support reliable ownership and revision matching. Add only the missing evidence.
3. **Complete local use.** Add pinned revisions, working-copy comparison, targeted refresh and documentation export.
4. **Extend to teams.** Add GitHub reviews, artifact retention and shared links. Defer dashboards and account administration until the review workflow works independently.

The largest open question is how reliably independently generated maps preserve identity. Measure false additions and removals on the fixture before committing to an upstream adapter or a replacement engine.
