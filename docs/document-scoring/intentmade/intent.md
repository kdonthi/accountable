# IntentMade · Approval tied to issue content

## Problem

An operator approves a particular issue, but someone can edit it before an automated worker publishes. The operator could receive a change they never authorized.

## Intended outcome

Carry out only the work the operator reviewed, even if the issue changes between dispatch and publication.

## Scope

Manual submissions only. A new approval can authorize revised text. Label-driven intake is a separate workflow.

## Success

An operator can change the body after dispatch and see publication blocked. Changing only a label leaves the approved work eligible.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/kbak/intentmade#readme) · [Public intent](https://github.com/kbak/intentmade/blob/main/docs/intent.md) · [Public specification](https://github.com/kbak/intentmade/blob/main/docs/spec.md)

[Plan](plan.md) · [Specification](spec.md)
