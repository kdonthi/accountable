# draw.io Desktop · Offline desktop editing

## Problem

A team works on confidential files on disconnected computers. A cloud dependency can interrupt editing or disclose document contents.

## Intended outcome

Let the team create, save and reopen documents offline while administrators can disable update traffic.

## Scope

Local files and packaged resources only. Exclude collaboration. Update checks may run only when enabled and must never receive document content.

## Success

With updates disabled, a user can save and reopen an edited document with no outbound request.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/jgraph/drawio-desktop#readme)

[Plan](plan.md) · [Specification](spec.md)
