# Litestream · Bounded replication shutdown

## Evidence

The stopping-replication guide specifies a process deadline, interrupted startup and final synchronization behavior. [Project guide](https://github.com/benbjohnson/litestream#readme)

## Proposed requirements

- R1. Use a single deadline for the whole process.
- R2. A second signal interrupts the wait.
- R3. A timeout or interruption cannot produce a successful exit status.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Complete the final sync early | Exit successfully without waiting out the budget. |
| Stall startup for the entire budget | Exit unsuccessfully at the deadline. |
| Send a second signal during final sync | Stop waiting and report possible incomplete replication. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
