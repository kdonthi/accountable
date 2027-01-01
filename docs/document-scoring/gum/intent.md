# Gum · Scriptable choice

## Problem

A shell script author needs a person to choose a value. Screen decoration mixed into the answer can corrupt the next command.

## Intended outcome

Let the author capture exactly the selected value through standard output and tell cancellation apart from a selection.

## Scope

One choice from a provided list. Exclude fuzzy search and multiple selection.

## Success

A script captures a choice containing spaces unchanged. Cancellation yields no value and cannot trigger the next action.

---

Independent reconstruction for [document scoring](../README.md). [Project guide](https://github.com/charmbracelet/gum#readme)

[Plan](plan.md) · [Specification](spec.md)
