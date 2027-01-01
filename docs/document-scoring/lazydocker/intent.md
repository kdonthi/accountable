# Lazydocker · Restart diagnosis

## Problem

A developer restarts a failing service and switches between commands to learn whether it stayed up. A successful command can conceal an immediate exit.

## Intended outcome

Keep the selected service, recent output and live state together so the developer can see what happened.

## Scope

One local Docker service at a time. Leave bulk operations and automatic restarts out.

## Success

A developer can distinguish a recovered service from an immediate exit without leaving the terminal view.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/jesseduffield/lazydocker#readme)

[Plan](plan.md) · [Specification](spec.md)
