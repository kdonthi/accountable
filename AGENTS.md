# Accountable

SIDENOTE: this repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`

## Where to find things

- `docs/intent.md`: what we're building
- `docs/TECH_STACK.md`: the stack
- `docs/BRAND.md`: the look, for UI work
- `docs/STATUS.md`: what's done so far

Update `docs/STATUS.md` when you finish a piece of work

## Tests

`npm test` runs every test and fails if any test fails, so it must pass before any change is called done:

1. `npm run test:backend`: the backend's unit and API tests (pytest)
2. `npm run test:frontend`: the frontend's unit tests (Vitest)
3. `npm run test:e2e`: the end-to-end tests in the installed Google Chrome (Playwright), which start their own servers on ports 8001 and 5174

The layers run in that order and stop at the first that fails. The tests use their own database, so they never touch `data/accountable.db`. Fix a failing test or the code; never skip, weaken or retry a test until it passes. `npm run check:requirements` checks every requirement in `docs/spec.md` has a test.

