# IntentMade · Approval tied to issue content

## Delivery sequence

1. Capture repository, issue number and title/body digest together at approval. Save a fixture with a fixed issue and two body versions.
2. At build entry, reload the issue and require the approved identity and digest. Reuse that check immediately before publishing. Do not include labels in the digest.
3. Exercise the publisher with edits injected between the two checks. Verify zero publication calls on mismatch and one on a label-only change.

## Failure handling

Missing approval or a failed read blocks progress. Keep the run available for inspection and require a fresh submission for edited content.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/kbak/intentmade#readme) · [Public intent](https://github.com/kbak/intentmade/blob/main/docs/intent.md) · [Public specification](https://github.com/kbak/intentmade/blob/main/docs/spec.md)

[Intent](intent.md) · [Specification](spec.md)
