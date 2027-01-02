# Accountable

Keep responses as concise as possible. Lead with the answer and preserve essential details.

SIDENOTE: this repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`

## Notes

- At the end of every phase, run Playwright yourself against the local app with isolated data. Exercise the phase’s user workflows, inspect the results, fix failures and rerun. Record coverage, results and remaining gaps in `docs/STATUS.md` before marking work complete.
- For every Agent A proposal or change, including design discussions, apply the [construction package check](agents/design/AGENTS.md#construction-package-check) before recommending or implementing it. Briefly explain which output it supports and flag missing inputs. Keep the [source-of-truth goal](docs/intent.md) primary.
- Keep the design as simple as possible. Use the five concepts in [the house data model](docs/entities.md) first. Add a new concept only when a concrete design or drawing requirement cannot be represented clearly with an existing property or relationship.
- Keep `docs/intent.md` focused on the problem, users, intended outcomes, scope, high-level inputs and outputs, essential constraints and success criteria.
- Put detailed requirements, design limits, validation rules, workflows and acceptance tests in `docs/spec.md`.

## Where to find things

- `docs/TECH_STACK.md`: the stack
- `docs/BRAND.md`: the look, for UI work
- `docs/eraser/README.md`: reference index for DSL, visual editing and future AI work
- `docs/STATUS.md`: what's done so far

Update `docs/STATUS.md` when you finish a piece of work
