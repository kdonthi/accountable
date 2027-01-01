# IT Tools · Adding a utility

## Evidence

The contribution guide describes generated files and an import followed by manual category registration. [Project guide](https://github.com/CorentinTh/it-tools#readme)

## Proposed requirements

- R1. Create a starter module and an index import once.
- R2. Document the manual category step.
- R3. Verify the registered tool is reachable from its category.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Generate a fresh slug | The starter files and one import exist. |
| Run the same command again | No duplicate import or overwritten view appears. |
| Assign the tool to a category | The visible listing opens its page. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
