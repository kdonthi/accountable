# Eraser prompt index

[Reference index](README.md) · [AI execution flow](ai.md)

**Start with [the shared DSL edit prompt](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/edit/nativeDsl/shared.ts#L17).** It tells the model how to preserve unrelated content, change only the intended entities and report when nothing needs changing. The closest analogue for a housing editor is moving one window without replacing the wall or renaming other windows.

Source templates in Eraser `bb8e46219a`. The links below lead to the instructions themselves or the code that assembles them. The final messages vary by request. No live model calls were made.

## Editing an existing diagram

| Task | Actual instructions | How to read them |
| --- | --- | --- |
| Flowchart or cloud architecture | [Shared contract](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/edit/nativeDsl/shared.ts) + [type guidance](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/edit/nativeDsl/cadFlow.ts) | Distinguish a label change from an identity change. Here CAD means cloud architecture. |
| Entity relationships or BPMN | [ERD](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/edit/nativeDsl/erd.ts) · [BPMN](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/edit/nativeDsl/bpmn.ts) | Each contributes its own guidance and syntax to the same [prompt builder](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/edit/nativeDsl.ts). |
| Sequence diagram | [Line editing prompt](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/edit/dsl.ts) | This path addresses numbered source lines. Reading this file alone misses native command editing. |
| Freeform canvas | [Shared operations](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/freeform/prompts.ts#L61) · [Simple edit](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/freeform/prompts.ts#L499) · [Combined edit](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/freeform/prompts.ts#L510) | Compare [simple edit assembly](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/freeform/freeformEditService.ts#L144) with [operations or re-creation](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/toolExecutor/executors/DiagramEditExecutor.ts#L781). |

## Generating a new diagram

For DSL types, open the file and search for `_CREATE_PROMPT`. The `_SYNTAX` section is also used by the corresponding edit prompt.

[Flowchart](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/generate/flow.ts#L64) · [Cloud architecture](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/generate/cad.ts#L53) · [ERD](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/generate/erd.ts) · [BPMN](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/generate/bpmn.ts#L70) · [Sequence](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/generate/sd.ts)

[Shared template fragments](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/_shared/partials.ts) fill in reusable syntax guidance. [DSL generation assembly](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/AutoDiagramService.ts#L263) selects the template and adds the request and context. Freeform uses a [separate generation prompt](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/generate/freeform.ts#L6) and [style-aware builder](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/generate/freeform.ts#L357).

## Trace one flowchart edit

1. [Message assembly](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/AutoDiagramService.ts#L741) selects the system prompt. The current diagram, request, attachments and optional workspace context travel in user messages.
2. [Response schema](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/dslEditResponse.ts#L175) defines three modes — commands, rewrite and unchanged. Read this alongside the prompt to understand the allowed response.
3. [Repair instructions](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/executeDslEdit.ts#L194) tell the model how to respond after validation fails. These instructions are easy to miss in the initial prompt.
4. [Contract tests](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/prompts/edit/__tests__/dsl.spec.ts) check that prompt selection matches supported diagram types and that sequence diagrams use their own format.

**For future housing edits**, reuse the idea of shared syntax guidance and explicit no-change responses. Start with targeted commands and a preview. Keep regulatory checks in the engine. A prompt cannot establish that a proposed change is safe.
