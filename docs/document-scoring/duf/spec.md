# duf · Filtered disk reports

## Evidence

The guide documents filters for device groups, filesystems and mount paths alongside JSON output. [Project guide](https://github.com/muesli/duf#readme)

## Proposed requirements

- R1. Combine different filter categories by intersection.
- R2. Use the same selected records for both formats.
- R3. JSON output must contain no table decorations.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Select local mounts under /home | Both formats list the same paths. |
| Match no device | JSON parses as an empty array. |
| Pass an invalid pattern | Report an input error distinct from a valid empty result. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
