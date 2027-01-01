# draw.io Desktop · Offline desktop editing

## Delivery sequence

1. Bundle application assets and connect local open and save operations. Exercise the editor with networking disabled.
2. Gate the update scheduler on the administrator setting. Keep document payloads outside the update request.
3. Capture outgoing traffic during a cold start and a file round trip with checks disabled. Compare reopened shapes and text with the saved model.

## Failure handling

On write failure keep edits in memory and display a retry option.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/jgraph/drawio-desktop#readme)

[Intent](intent.md) · [Specification](spec.md)
