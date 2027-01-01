# Plant 3D Web · Measurement point selection

## Evidence

The public draft separates display and snap for four point sources. Source retention is a proposed extension. [Project guide](https://github.com/happyrust/plant3d-web#readme) · [Public specification](https://github.com/happyrust/plant3d-web/blob/main/specs/001-measurement-pick-sources/spec.md)

## Proposed requirements

- R1. Display affects markers only.
- R2. Snap affects candidate selection only.
- R3. A recorded point retains the source and coordinates.

## Proposed acceptance tests

| Scenario | Expected result |
| --- | --- |
| Hide PTSET but leave its snap enabled with no other source | No marker appears and the selected point records PTSET. |
| Disable every snap option | No point is added. |
| Enable two coincident sources | Apply a documented tie rule and show the winning source. |

Independent reconstruction. The tests describe intended behavior and have not been run against upstream. [Intent](intent.md) · [Plan](plan.md) · [Scoring](../README.md)
