# Interactive repository map

## Problem and users

When an AI assistant or teammate changes a codebase over several commits, a file diff can be hard to connect to the design. A learner, maintainer or reviewer should be able to answer three questions. How does the system fit together? What changed since the version I started with? Where can I verify it in the code?

## Intended experience

Open a local Git repository and choose an initial version. Explore a map of the system, then follow a changed area down to its components, files and functions. Keep the same comparison in view throughout.

Let AI suggest useful levels and names based on the repository. For the planned housing app, a reviewer might start at the API, open the Rule Engine and follow a changed check to the exact line that altered a threshold. A smaller project can skip levels that add no information.

## First scope

- **Inputs** include a local Python or TypeScript project, a chosen baseline commit or tag, and a later revision or the current working copy.
- **Output** is an interactive map showing added, removed and modified code and dependencies, with access to the underlying Git diff.
- **Trust** depends on keeping the initial version fixed until the user changes it, distinguishing inferred relationships from observed ones and making missing coverage visible.

The first version supports understanding and review. It leaves source editing, automatic refactoring and runtime tracing out of scope.

## Success

A reviewer can trace a change spanning multiple commits from an overview to its source without losing the baseline. They can distinguish a new dependency from an edit inside an existing function, inspect removed code and recognize unchanged areas when the map refreshes. Comparing a version with itself shows no changes.

[Research and candidate tools](research.md)
