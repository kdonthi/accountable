# Timelinize · Personal timeline import

## Evidence

The project describes importing diverse personal records into one local timeline. [Project guide](https://github.com/timelinize/timelinize#readme)

## Proposed requirements

- R1. Every imported record retains its source.
- R2. Imports stay local.
- R3. Undated items remain discoverable.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Import one message and one photo from the same date | Both appear in the day view with different source labels. |
| Import a photo without a timestamp | It appears under unknown date. |
| Import a damaged record beside a valid one | The valid record is available and the failure is reported. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
