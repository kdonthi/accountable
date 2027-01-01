# duf · Filtered disk reports

## Delivery sequence

1. Create a fixture containing local, network and temporary mounts. Normalize each row before formatting.
2. Apply group, filesystem and mount filters once. Feed the resulting list to both table and JSON renderers.
3. Compare the sets of mount paths after filtering the fixture to local devices.

## Failure handling

Return an empty JSON list for a valid filter that matches nothing.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/muesli/duf#readme)

[Intent](intent.md) · [Specification](spec.md)
