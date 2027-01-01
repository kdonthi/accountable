# draw.io Desktop · Offline desktop editing

## Evidence

The project describes self-contained application scripts, update controls and isolation of diagram content. [Project guide](https://github.com/jgraph/drawio-desktop#readme)

## Proposed requirements

- R1. An offline launch must not depend on remote assets.
- R2. Disabling updates suppresses the scheduler.
- R3. The updater must never transmit document content.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Disable updates and save offline | Reopening preserves the edited document and the request log is empty. |
| Enable updates with a unique marker inside a document | No request contains the marker. |
| Deny writes to the destination | The user retains the unsaved edit. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
