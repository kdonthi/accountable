# Lazydocker · Restart diagnosis

## Delivery sequence

1. Bind the selected service to a log pane and status row. Use the container ID rather than its row number.
2. Add a restart action for the selected ID. Refresh state when the command finishes and reconnect the log stream.
3. Try a healthy service and verify that its new output appears after restart.

## Failure handling

Show a command error in the status area and leave the old output available.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/jesseduffield/lazydocker#readme)

[Intent](intent.md) · [Specification](spec.md)
