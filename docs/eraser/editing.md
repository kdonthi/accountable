# Visual edits and consistency

[Index](README.md) · [DSL](dsl.md) · [Future AI edits](ai.md)

## Follow a visual edit

1. [runDiagramCommands](/Users/kau/Downloads/eraser/packages/excalidraw/src/verticals/diagrams/executeCodeCommand.ts) chooses the source text and passes a sequence of commands to the editing engine. On success it updates the scene through the code manager and updates the mounted editor. Rejected commands return without committing.
2. [Command types](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/commandTypes.ts) describe permitted operations. [applyDiagramCommands](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/applyDiagramCommand.ts) runs them in order on the previous result. [Source lookups](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/sourceIndex.ts) locate statements and [source edits](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/sourceEdits.ts) patch text.
3. [Validation](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/validate.ts) compares parser errors before and after the batch. This allows some unrelated errors to remain. A successful parse alone says nothing about physical feasibility.
4. [DiagramCodeManager](/Users/kau/Downloads/eraser/packages/excalidraw/src/element/diagrams/sceneHandlers/handleCodeChanges.ts) coordinates parsing and scene updates. [ID mapping](/Users/kau/Downloads/eraser/packages/excalidraw/src/verticals/diagrams/idMap.ts) preserves identity across syntax changes. [Line mapping](/Users/kau/Downloads/eraser/packages/excalidraw/src/verticals/diagrams/lineMapping.ts) connects canvas selections to source lines.

## What to adapt for a window move

| Risk | Proposed behavior for the Home Design Engine |
| --- | --- |
| The same window appears twice after a move | Address it by a persistent ID. Update its measured offset on the parent wall. Check the materials count stays constant. |
| A user types half a dimension and then drags | Keep the draft visible. Resolve the unfinished text before replacing it with a visual edit. |
| Two openings overlap | Explain the conflict on the canvas and in the text. Keep the last valid geometry for generated outputs. |
| A local requirement fails or lacks evidence | Show the finding on that revision. Keep it distinct from a syntax error. Follow the draft spec’s export policy. |
| An older render finishes late | Compare revision IDs before displaying results. Never combine drawings from one revision with quantities from another. |

Eraser’s code manager documents how a cache can advance before the scene catches up. For the first prototype, try recomputing the small home from one revision before taking on incremental cache coordination.

## Tests worth reading

- [Command batches](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/tests/applyDiagramCommands.spec.ts) for ordering and rejected edits.
- [Source edits](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/tests/sourceEdits.spec.ts) for text preservation.
- [Convergence checks](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/tests/convergence.spec.ts) for how comments stay associated with their statements.

The first housing test should compare the same move performed visually and through text. Compare physical geometry, IDs, findings and quantities, allowing harmless formatting differences.
