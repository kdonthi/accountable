# IntentMade · Approval tied to issue content

## Evidence

The public intent and requirements connect operator authority to an issue snapshot. [Project guide](https://github.com/kbak/intentmade#readme) · [Public intent](https://github.com/kbak/intentmade/blob/main/docs/intent.md) · [Public specification](https://github.com/kbak/intentmade/blob/main/docs/spec.md)

## Proposed requirements

- R1. A worker may start only with a matching approval record.
- R2. Recheck before publication even when build validation passed.
- R3. Manual approval depends on the content, independently of label history.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Edit the body while tests run | The publish step stops and names the stale approval. |
| Remove the stored approval | No work begins. |
| Change only a label | The original approval remains valid. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
