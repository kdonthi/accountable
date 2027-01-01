# Plant 3D Web · Measurement point selection

## Delivery sequence

1. Create a per-source pair of display and snap flags for position, mesh, PTSET and primitive points. Use a fixture with coincident candidates.
2. Filter markers using display and hit candidates using snap. Keep the chosen source on the measurement record.
3. Test each flag pair on the fixture and verify recorded coordinates and source after reloading the measurement.

## Failure handling

When no candidate is eligible, leave the last measurement unchanged and show that no source is enabled.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/happyrust/plant3d-web#readme) · [Public specification](https://github.com/happyrust/plant3d-web/blob/main/specs/001-measurement-pick-sources/spec.md)

[Intent](intent.md) · [Specification](spec.md)
