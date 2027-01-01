# Gum · Scriptable choice

## Delivery sequence

1. Build a selector that tracks the highlighted index and retains the original string. Keep terminal drawing separate from the result stream.
2. Return the original selected value on confirmation. On cancellation return a nonzero status with empty standard output.
3. Run a shell harness in a pseudo-terminal. Capture output and status separately for a value containing spaces, a colored prompt and cancellation. Assert the follow-up command runs only for confirmation.

## Failure handling

Reject an empty option list before opening the selector. Restore the terminal after either exit path.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/charmbracelet/gum#readme)

[Intent](intent.md) · [Specification](spec.md)
