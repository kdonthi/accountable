# Eraser reference for the Home Design Engine

Start with one question. When someone drags a window, how do the drawing, text and materials list keep referring to the same window?

| Read when deciding… | Guide | Priority |
| --- | --- | --- |
| What represents a home and how text becomes a drawing | [DSL and design data](dsl.md) | Before choosing the model |
| How a drag changes text, how errors surface and what to test | [Visual edits and consistency](editing.md) | First editor prototype |
| How a natural-language request becomes a checked edit | [AI editing](ai.md) | After the MVP |
| Where the actual edit and generation instructions live | [Prompt index](prompts.md) | Future AI reference |

**Recommendation for discussion.** Borrow Eraser’s typed edits, parser independent of the UI and links between source and canvas. Keep one accepted design revision with stable component IDs and physical measurements. Let the floor plan, 3D view and documents read that revision.

```mermaid
flowchart LR
    T[Text draft] --> P[Parse]
    V[Canvas edit] --> C[Edit command]
    P --> G{Valid geometry?}
    C --> G
    G -->|No| D[Explain error and retain prior revision]
    G -->|Yes| R[Design revision]
    R --> O[Views and draft documents]
    R --> H[Hollister checks]
    H --> F[Findings and review status]
```

This is a possible housing workflow. Eraser itself has [different sources of truth for DSL and freeform diagrams](/Users/kau/Downloads/eraser/docs/architecture/freeform-diagrams.md). Decide how to persist our design during planning. The home DSL describes the home. Separate checks evaluate it.

## How to use these notes

Read only the relevant guide, then follow its source links. The [intent](../intent.md) and [draft specification](../spec.md) define our scope. These notes do not add requirements.

Static review of the local Eraser checkout at `bb8e46219a`. Links into Eraser assume `/Users/kau/Downloads/eraser`. If it moves, use the path after `eraser/` in the new checkout. Tests are reading references and were not run.
