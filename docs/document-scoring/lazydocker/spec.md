# Lazydocker · Restart diagnosis

## Evidence

The README describes the restart and diagnosis loop that motivates the terminal UI. [Project guide](https://github.com/jesseduffield/lazydocker#readme)

## Proposed requirements

- R1. A changing list must preserve the target identity.
- R2. A completed restart request alone cannot establish health.
- R3. The view must distinguish old output from new output.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Reorder rows during restart | Only the originally selected service is targeted. |
| Have the process exit immediately after restart | Show the exited state and the last error. |
| Disconnect the Docker daemon | Keep previous output marked stale. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
