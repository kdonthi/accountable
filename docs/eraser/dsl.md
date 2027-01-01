# DSL and design data

[Index](README.md) · [Next — visual editing](editing.md)

## Choose what owns a dimension

Eraser’s [architecture note](/Users/kau/Downloads/eraser/docs/architecture/freeform-diagrams.md) describes two different systems. In DSL diagrams the text owns the logical diagram, though incremental layout can use existing element positions and sizes. Freeform diagrams persist scene elements and derive extra drawing elements for interaction.

For a home, moving a label can be cosmetic. Moving a wall changes the design. Keep the wall’s measured position in the design and the label offset in view state. Zooming, laying out labels or resizing the browser must never change a cut dimension.

## Trace a flowchart through Eraser

1. **Define syntax.** The [unified grammar](/Users/kau/Downloads/eraser/packages/diagram-parser/src/diagrams/unified/grammar.jison) describes tokens and productions for flowcharts, cloud architecture and BPMN. The [package scripts](/Users/kau/Downloads/eraser/packages/diagram-parser/package.json) generate a parser with Jison. Read the grammar before the generated code.
2. **Build domain objects.** The [flowchart parser registration](/Users/kau/Downloads/eraser/packages/diagram-parser/src/diagrams/flowChart/index.ts) connects the grammar to a diagram factory and error type. [FlowChart](/Users/kau/Downloads/eraser/packages/diagram-parser/src/diagrams/flowChart/FlowChart.ts) sets defaults. [BaseSyntaxHandler](/Users/kau/Downloads/eraser/packages/diagram-parser/src/diagrams/unified/BaseSyntaxHandler.ts) holds shared behavior.
3. **Keep parsing available outside the editor.** [headless.ts](/Users/kau/Downloads/eraser/packages/diagram-parser/src/headless.ts) exposes parsing without loading React editor configuration. [The import test](/Users/kau/Downloads/eraser/packages/diagram-parser/src/edit/tests/headlessImport.spec.ts) guards the editing modules against that dependency. This boundary is useful for batch checks and document generation.
4. **Draw the parsed result.** [createFlowChartDiagram](/Users/kau/Downloads/eraser/packages/excalidraw/src/element/diagrams/flowChart.ts) handles parsing, ID transfer and layout. [The canvas conversion](/Users/kau/Downloads/eraser/packages/excalidraw/src/verticals/diagrams/graphvizToDTO/flowChart/dtoToExcalidraw.ts) produces drawable elements. Automatic graph layout solves a different problem from measured construction geometry.

## Decision to test before choosing a grammar

Try a small example with a wall, two identical windows and a comment. Rename the wall, move one window visually and reopen the design. Check IDs, parent references, units, dimensions and comment retention.

| Option | Benefit | Cost to investigate |
| --- | --- | --- |
| Persist DSL text and derive the model | Preserves author formatting when edits patch small spans | Every canvas action needs safe source rewriting |
| Persist a structured model and generate canonical text | Easier to share measured geometry across many outputs | Formatting and comments can disappear unless explicitly represented |

Choose one authoritative representation. Avoid saving both as independently editable masters. Test the tradeoff before adopting a parser generator or writing a custom grammar.
