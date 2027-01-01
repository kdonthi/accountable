# duf · Filtered disk reports

## Problem

An operator investigating disk pressure sees unrelated mounts. Recreating the terminal filters in a script can produce a different list.

## Intended outcome

Let operators narrow a report and reuse the same selection in automation.

## Scope

Include device groups, filesystem types and mount patterns. Reporting is read-only.

## Success

For the same snapshot and filters, the table and JSON output identify exactly the same mounts.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/muesli/duf#readme)

[Plan](plan.md) · [Specification](spec.md)
