# Litestream · Bounded replication shutdown

## Delivery sequence

1. Introduce one process deadline on the first stop signal. Pass the remaining budget through startup cancellation, child shutdown and database close.
2. Use a fresh bounded context for the final sync. Stop on deadline or a second signal and return a nonzero exit status when completion is uncertain.
3. Use a fake clock and a blocking replica. Check clean completion, timeout during startup and repeated signals. Assert both exit status and elapsed budget.

## Failure handling

Invalid duration settings fall back to the documented default with a warning. Emit the incomplete-sync warning before exiting on interruption.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/benbjohnson/litestream#readme)

[Intent](intent.md) · [Specification](spec.md)
