# Repository map research

**Try CodeBoarding first to evaluate the experience. Try PolyGraph first if we need to adapt code.** The key question is whether a reviewer can follow a change from a system overview to the exact lines that explain it, even several commits after the initial version.

This review covers upstream documentation and repository layouts. No tools were installed or run. The recommendations are candidates for evaluation.

## What we can reuse

| Project | What the project documents | What we still need to check |
| --- | --- | --- |
| [CodeBoarding](https://github.com/CodeBoarding/CodeBoarding#readme) | Expandable components, source navigation and browser comparison of two local analysis files. Its PR workflow pairs changed components and dependencies with code diffs. | Can local comparisons show the same line diffs without the GitHub Action? Analysis requires a configured model. The MIT statement covers the engine and CLI. Verify viewer reuse separately. |
| [PolyGraph](https://github.com/CapsaicinBunny/PolyGraph#readme) | MIT or Apache-2.0. Local Python and TypeScript analysis, Tree-sitter language support, TypeScript compiler analysis, source evidence and JSON export. Its CLI compares Git revisions and working files for graph changes. | The docs describe the interactive explorer and CLI diff separately. Test whether the explorer can display both versions together and whether edits that preserve dependencies appear. Package boundaries may miss product concepts. |
| [ArchiLens](https://github.com/saurabh-oss/archilens#readme) | Tree-sitter analysis, local module drill-down, JSON snapshots and Git comparison reports. The deepest view describes AI-inferred flows. | Verify whether comparison highlights persist during navigation. I could not confirm a reuse license from the [package listing](https://pypi.org/project/archilens/) or repository. Treat as a reference pending verification. |
| [LikeC4](https://github.com/likec4/likec4#readme) | MIT. A flexible architecture model with custom element types and nested views. | A good presentation option if package diagrams prove too technical. We would need to supply the model and connect changes to Git evidence. |

## Where the approaches differ

The [C4 model](https://c4model.com/diagrams) gives us a vocabulary for moving between levels. Use only the levels that answer a question. A small library might need just modules and functions. A web app may benefit from a view of its browser, API and data store before showing components.

Git can identify edited lines. Comparing dependency graphs can reveal a newly introduced connection. Neither alone explains a change in a business rule whose imports stay the same. AI can suggest meaningful groups and explain them, but a revised label should never count as a code change.

## Proposed evaluation before choosing a dependency

Use the same small Python and TypeScript sample for both candidates. This repository currently contains course examples and plans for the housing app, so scanning the entire root would give a misleading picture of the product.

1. Save an initial revision. Change a rule threshold without changing imports. Check that the map leads to the edited line and shows no new dependency.
2. In a second commit, move a file and introduce a dependency. Compare with the original revision. Check that both commits remain visible, the move is recognizable and the new connection has source evidence.
3. Remove the dependency locally. Check the working copy against both the second commit and the initial revision. Only the former should show a removed connection.
4. Repeat an unchanged comparison. Check for spurious changes from layout, naming or AI grouping.

If CodeBoarding handles these cases locally, use it directly. Otherwise, inspect [PolyGraph’s comparison and export capabilities](https://github.com/CapsaicinBunny/PolyGraph#graph-diffing) before considering a custom viewer. The first thing to verify is whether exported nodes and relationships can be matched across revisions and linked to source on both sides.
