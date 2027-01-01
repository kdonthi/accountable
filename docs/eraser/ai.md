# AI editing after the MVP

[Index](README.md) · [Actual prompt templates](prompts.md) · [Manual edit path](editing.md)

Read this when a person can already make a reliable edit without AI. No AI dependency is needed to prototype the editor.

## Trace one Eraser workspace request

1. [AI overview](/Users/kau/Downloads/eraser/docs/ai/ai-overview.md) maps the planner and tool executors. [Interaction data model](/Users/kau/Downloads/eraser/docs/ai/ai-interaction-data-model.md) gives session context. Follow the workspace DSL route here. Freeform editing takes another path.
2. [DiagramEditExecutor](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/toolExecutor/executors/DiagramEditExecutor.ts) checks the target, branches by diagram type and passes the existing code and request context to [AutoDiagramService](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/AutoDiagramService.ts). Search for `_executeDslEdit` and `editExistingDiagram`.
3. [The response contract](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/dslEditResponse.ts) permits commands, replacement text or no change. The available commands depend on diagram type.
4. [executeDslEdit](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/executeDslEdit.ts) uses the parser’s command and validation helpers and includes bounded retries and repair paths. [Response tests](/Users/kau/Downloads/eraser/packages/platform/backend/services/ai/diagrams/__tests__/dslEditResponse.spec.ts) illustrate restrictions on allowed parameters.

## A narrower approach for physical designs

Suppose someone asks to move the kitchen window 20 cm toward the entrance.

- Identify the window, wall and direction. Ask for clarification if there are two plausible windows.
- Propose one existing editor command against a specific design revision. Reject a stale proposal if the design has since changed.
- Run the same geometry and regulatory checks as a manual edit. Preview the dimension change, affected documents and unresolved findings before accepting it.
- Preserve the original on rejection. Confirm unrelated components remain unchanged.

Start with constrained commands. A whole-design rewrite could change unrelated measurements while remaining syntactically valid. Leave code interpretation, rule approval and professional sign-off outside the AI editor. Revisit planning tools, retries and session storage only when real editing tasks need them.
