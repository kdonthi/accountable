# Gum · Scriptable choice

## Evidence

The tutorial uses a chooser whose standard output can be captured in shell variables. [Project guide](https://github.com/charmbracelet/gum#readme)

## Proposed requirements

- R1. Confirmation emits only the selected value and one line terminator.
- R2. Cancellation emits no result and a nonzero status.
- R3. Prompt styling stays outside the result stream.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Select New York | Command substitution yields exactly New York. |
| Cancel after highlighting an item | The guarded follow-up command never runs. |
| Invoke with no choices | Exit with an error and no selection. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
