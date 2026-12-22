# Plan: building the Accountable MVP

This plan builds what `docs/spec.md` describes, for the outcome in `docs/intent.md`. Requirement IDs (such as `PIPE-3`) refer to Part 1 of the spec, and section numbers (such as "spec §3") to Part 2. The look is mockup 4 (`docs/mockups/mockup-4.html`).

No code is written until this plan is agreed. After that, each phase is built in a fresh session, and the phase ends with a commit ("Build: phase 1" and so on) once its proof passes.

## Files that change

Everything below is new, except `.gitignore`, `docs/STATUS.md` and `docs/spec.md`. `README.md` is not touched.

### Repository root

| File | What it holds |
| --- | --- |
| `package.json` | npm workspaces (`frontend`, `e2e`) and the scripts `dev`, `test`, `seed`, plus `test:backend`, `test:frontend`, `test:e2e` |
| `package-lock.json` | Locked JavaScript dependencies |
| `pyproject.toml`, `uv.lock` | The Python project (FastAPI, uvicorn, SQLAlchemy, pydantic; pytest and httpx for tests), Python 3.12 |
| `scripts/dev.mjs` | Checks ports 8000 and 5173 are free (C9), then starts the backend and frontend together, and prints the address |
| `scripts/requirements.mjs` | `npm run check:requirements`: every requirement ID in the spec has a test, or a reason it's checked by hand |
| `scripts/seed.mjs` | Runs the backend's reset command, passing `--yes` through |
| `.gitignore` | Add `data/` so the database and backups are never committed (RUN-6, C10). `*.db` is already ignored |

### Backend (`backend/`)

| File | What it holds |
| --- | --- |
| `backend/accountable/__init__.py` | Package marker |
| `backend/accountable/config.py` | Database path from `ACCOUNTABLE_DB` (default `data/accountable.db`), backup folder, "today" from the computer's local date, with an override for tests |
| `backend/accountable/db.py` | SQLAlchemy Core `MetaData` and the four tables from spec §2, with foreign keys, indexes and checks; engine setup with SQLite foreign keys turned on; `create_all` on start |
| `backend/accountable/stages.py` | The stages, their order, usual probabilities and "open" set (DEAL-5) |
| `backend/accountable/errors.py` | The errors rules raise (not found, conflict, field errors), each turned into an HTTP status by the API |
| `backend/accountable/schemas.py` | Pydantic models for every request and response, with the field rules from spec §2 (DATA-5) |
| `backend/accountable/repo/organizations.py` | Organization queries: list with search, sort and paging leaving ghosts out; get with contacts and deals; create, update, ghost |
| `backend/accountable/repo/contacts.py` | Contact queries; changing organization with or without moving their open deals, in one transaction (CON-3); delete (refused while on a deal, DEL-3; deletes own activities, DEL-4) |
| `backend/accountable/repo/deals.py` | Deal queries, `is_late`, create, update, delete (DEL-5) |
| `backend/accountable/repo/activities.py` | Log, edit, delete, mark done; timelines for a contact (own plus its deals' activities, ACT-3) and for a deal |
| `backend/accountable/repo/common.py` | Shared paging, sorting and JSON shapes for the repository modules |
| `backend/accountable/repo/previews.py` | What a delete would do, for the delete dialog |
| `backend/accountable/rules.py` | The single `change_stage` function (spec §3: probability, stage-change entry, close date, customer status) and position maths for moves, including renumbering |
| `backend/accountable/dashboard.py` | All dashboard figures for 3, 6 or 12 months, including the funnel from stage history (C3) |
| `backend/accountable/seed.py` | Builds the sample data with dates counted from today (spec §7, SEED-1 to SEED-4) |
| `backend/accountable/reset.py` | The reset command: asks for confirmation unless `--yes`, copies the database to `data/backups/`, rebuilds it with fresh sample data (RUN-5) |
| `backend/accountable/api/__init__.py` | FastAPI app, router wiring, error handlers (`422` per field, `404`, `409`) |
| `backend/accountable/api/deps.py` | One database transaction per request, and the paging parameters |
| `backend/accountable/api/organizations.py`, `contacts.py`, `deals.py`, `activities.py`, `pipeline.py`, `dashboard.py`, `delete_preview.py` | The endpoints in spec §4 |
| `backend/accountable/api/test_support.py` | `POST /api/test/reset`, registered only when `ACCOUNTABLE_TEST=1`, so e2e tests can start each test from sample data |
| `backend/accountable/main.py` | Entry point for uvicorn; creates and seeds the database on first start (RUN-3) |
| `backend/tests/conftest.py` | A fresh temporary database per test, a fixed "today", an API test client, small record factories |
| `backend/tests/test_*.py` | The backend tests listed under Proof |

### Frontend (`frontend/`)

| File | What it holds |
| --- | --- |
| `frontend/package.json` | React, Vite, TypeScript, React Router, TanStack Query, TanStack Table, dnd-kit, Recharts, `@fontsource` packages for the three brand fonts; Vitest and Testing Library for tests |
| `frontend/vite.config.ts` | Port 5173, `/api` proxied to the backend, Vitest settings |
| `frontend/index.html`, `frontend/src/main.tsx` | App entry; fonts imported from `@fontsource` (C1) |
| `frontend/src/styles/tokens.css` | Brand colours, text versions of colours, stage colours, surfaces, radii, type scale (spec §6) |
| `frontend/src/styles/global.css` | Base styles, focus rings, number font with tabular figures |
| `frontend/src/lib/api.ts` | Typed API client; turns `422` responses into field messages |
| `frontend/src/lib/types.ts` | The shapes the API returns |
| `frontend/src/lib/queries.ts` | Shared data fetching: pickers, today's date, refreshing after changes |
| `frontend/src/lib/format.ts` | Money (`$12,500`, `$1.2M`), dates, "3 days overdue" (UI-4) |
| `frontend/src/lib/stages.ts` | Stage names, order, colours and probabilities, matching the backend |
| `frontend/src/components/` | `AppShell` (top bar with tabs and search, as in mockup 4), `Panel`, `Button`, `Badge` (Late, status), `Dialog` (also the side panel), `DataTable` (with its search box and pager), `FormField`, `OrgName` (shows ghosts struck through, ORG-3), `Timeline` (with `ActivityForm`), `DeleteDialog`, `States` (loading, empty, error), `Toasts` |
| `frontend/src/pages/Dashboard.tsx` and `frontend/src/pages/dashboard/` | Period picker, opening sentence, figures strip, revenue line chart, follow-ups, deals-won bar chart, open pipeline by stage, recent activity, top-down funnel |
| `frontend/src/pages/Organizations.tsx`, `OrganizationPage.tsx` | Table and record page |
| `frontend/src/pages/Contacts.tsx`, `ContactPage.tsx` | Table with status filter, and record page |
| `frontend/src/pages/Deals.tsx`, `DealPage.tsx` | Table with late badges, and record page |
| `frontend/src/pages/Search.tsx` | Results from the top bar's search box, across organizations, contacts and deals |
| `frontend/src/pages/Pipeline.tsx` and `frontend/src/pages/pipeline/` | Board, columns, cards, stage bar, totals, drag and drop |
| `frontend/src/forms/` | Organization, contact and deal forms (the deal form fills the organization from the contact, DEAL-4; the contact form asks once whether to move open deals when the organization changes, CON-3) |
| `frontend/src/**/*.test.ts(x)` | The frontend tests listed under Proof |

### End-to-end tests (`e2e/`)

| File | What it holds |
| --- | --- |
| `e2e/package.json` | `@playwright/test` |
| `e2e/playwright.config.ts` | Uses the installed Google Chrome (`channel: "chrome"`); starts its own backend on 8001 and frontend on 5174 with a test database, so `npm test` needs nothing else running and never touches real data (QA-1) |
| `e2e/fixtures.ts` | Resets the test database to sample data before each test with a fixed "today"; fails any test that logs a browser console error (QA-2) |
| `e2e/*.spec.ts` | The end-to-end tests listed under Proof |

### Documents

| File | Change |
| --- | --- |
| `docs/STATUS.md` | One-time setup (install Node.js 24+ and uv), `npm install`, `uv sync`, then `npm run dev`, `npm test`, `npm run seed`; the address to open; where backups go. Updated at the end of each phase with what's done |
| `docs/spec.md` | Only if building shows the spec is wrong or silent somewhere; any change is noted in the phase's commit |

## Order of work

Seven phases. Each one leaves the app working, ends with `npm test` passing, and is one commit. Backend before frontend, so each screen is built against an API that's already tested.

### Phase 1: Skeleton and commands

1. Root `package.json` with workspaces and scripts; `pyproject.toml` with Python 3.12 and the backend packages.
2. A FastAPI app with `GET /api/health`, and a Vite React app that shows the top bar from mockup 4 and calls the health endpoint.
3. `scripts/dev.mjs` (port checks, both servers, prints the address) and `npm test` running pytest, Vitest and Playwright, each with one placeholder test.
4. Playwright config with installed Chrome, its own ports and its own database.
5. `data/` in `.gitignore`; setup steps in `docs/STATUS.md`.

Done when `npm run dev` opens the shell at `http://localhost:5173` on the Mac, and `npm test` passes.

### Phase 2: Data model, rules and sample data

1. The four tables, foreign keys and indexes (spec §2), with SQLite foreign keys on.
2. Repository functions for every record, including search, sort, paging and the ghost filter.
3. `change_stage` and the move maths, with renumbering (spec §3).
4. Delete rules in one transaction each (DEL-2 to DEL-7), including marking a ghost's open deals Lost through `change_stage`, and the delete-preview counts and open-deal value.
5. Sample data with relative dates and full stage history (spec §7), loaded on first start.
6. The reset command with confirmation, `--yes` and backup.

Done when the backend unit tests for rules, deletes, seed and reset pass. There's no UI change in this phase.

### Phase 3: API

1. Endpoints for organizations, contacts, deals, activities, pipeline, move, dashboard and delete preview (spec §4).
2. Validation that returns `422` with a message per field; `404` for missing records; `409` for a refused contact delete.
3. Dashboard figures: headline numbers, months for 3, 6 and 12, open pipeline by stage, funnel, recent activity, follow-ups.

Done when every endpoint's tests pass, including the dashboard figures against hand-worked numbers from a small fixed data set.

### Phase 4: Frontend foundation

1. Design tokens and global styles from spec §6 and mockup 4; fonts bundled.
2. App shell, routing for the five sections and the three record pages.
3. API client, formatting helpers, stage helpers.
4. Shared components: Panel, Button, Badge, Dialog, SidePanel, DataTable (search, sortable headings, paging), FormField, OrgName, EmptyState.

Done when the shell and an empty page for each section render with the brand, and the formatting and component tests pass.

### Phase 5: Tables, forms, record pages and timelines

1. Organizations, Contacts (with status filter) and Deals (with late badges) tables (TBL, CON-1, DEAL-1, DEAL-2).
2. Add and edit forms in a side panel, showing field errors from the API (DATA-5); the deal form fills the organization from the contact (DEAL-4); the contact form asks once about moving open deals when the organization changes (CON-3).
3. Delete dialogs with the counts and wording from spec §3, including the refused contact delete (DEL-1 to DEL-6).
4. Record pages for organizations, contacts and deals (ORG-2, CON-2, DEAL-3).
5. Timelines with logging, editing, deleting and marking follow-ups done (ACT-1 to ACT-7).

Done when the table, form, delete and timeline end-to-end tests pass.

### Phase 6: Pipeline

1. Board with six columns, cards, column totals, and the header with open value, expected revenue, late count and the labelled stage bar (PIPE-1, PIPE-5, PIPE-6).
2. Drag and drop with dnd-kit, between and within columns, keyboard included. The move shows at once, totals update at once, and the card goes back with a message if saving fails (PIPE-2, PIPE-3, PIPE-7).
3. "Add deal" in each column at that stage (PIPE-4).

Done when the pipeline end-to-end tests pass, including a card's place surviving a reload.

### Phase 7: Dashboard, finishing and the hand-run pass

1. Dashboard as in mockup 4: period picker, opening sentence, figures strip, revenue line chart, follow-ups with "Mark done", deals-won bar chart, open pipeline by stage, recent activity, top-down funnel (DASH-1 to DASH-9). Charts with Recharts, styled to the brand.
2. Empty states, loading states and error messages on every screen.
3. A performance check with a few hundred records of each kind (RUN-7).
4. Compare every screen with mockup 4 using Playwright screenshots, and fix differences.
5. Update `docs/STATUS.md`.
6. The hand-run pass (QA-3): Kaushik runs `npm install`, `uv sync` and `npm run dev` on the Mac; the builder uses the app in the Claude desktop app's built-in browser, covering every requirement, fixes what it finds, then hands over to Kaushik.

Done when `npm test` passes and the hand-run pass finds nothing left to fix.

## Risks

**Where the build runs.** The builder's shell in this setup is a Linux VM that shares the project folder with the Mac. Running `npm install` there would put Linux builds of packages like esbuild into the Mac's `node_modules` and break the app on the Mac; the VM also has Node 22 and no Chrome. Each phase should be built in a session that runs on the Mac itself (for example Claude Code in the Mac's terminal), or Kaushik runs `npm install`, `uv sync` and `npm test` on the Mac when asked. This is the riskiest part of the plan, because without it nothing can be tested.

**Pipeline positions.** Dropping cards between the same two cards many times halves the gap each time. The renumbering rule in spec §3 handles it, and a test drops a card 60 times in the same gap. Moves from two browser tabs at once could clash; with one user that's unlikely, and the board reloads after each save.

**Dates and "today".** Late deals, overdue follow-ups, "Won → today", the dashboard months and relative sample dates all depend on today's date. Every test fixes "today", and dates without a time are compared as local calendar dates, so results don't change near midnight or between time zones.

**Funnel figures.** The funnel depends on stage history. A deal created straight into a later column, or dragged past a stage, has no entry for the stages it skipped; the spec counts it in every stage up to the furthest one it reached, so skipped stages count too. Tests check the funnel against a small hand-worked data set.

**Open deals of a ghost.** Marking them Lost must happen in the same transaction as the ghosting, so a failure can't leave the organization deleted with only some deals moved. The API refuses an organization delete that has open deals but no choice, so the dialog can't skip it.

**Ghost organizations leaking.** A ghost must stay out of the Organizations table and the pickers, but show everywhere else as deleted. Every organization query goes through one repository function with an explicit "include ghosts" flag, and tests cover each place.

**Delete counts and results disagreeing.** The dialog's counts and the actual delete come from the same repository code, inside one transaction.

**Charts and the brand.** Recharts' defaults don't match the mockup (gridlines, fonts, rounded bar ends). A small set of brand chart settings is built once in phase 7 and used by every chart. The funnel is simple enough to draw with plain SVG if Recharts can't shape it.

**Windows.** Scripts use Node rather than shell commands, and Python runs through `uv run`, so the same commands work on Mac, Linux and Windows. Phase 1 has no Windows machine to check on; this stays a known gap until someone tries it.

**Real data.** The tests use their own database and ports, and the reset always backs up first, so a test run or a mistaken reset can't lose real data.

**Decided against:**

- **Alembic migrations.** The MVP creates its tables on start. Migrations come with the move to Supabase, when there's real data to carry forward.
- **An ORM.** The tech stack asks for SQLAlchemy Core with no raw SQL.
- **A state library such as Redux.** TanStack Query holds server data, and the rest is local state.
- **Hand-written tables, charts or drag and drop.** The tech stack asks for mature libraries.
- **Copying the mockup's HTML.** The mockup shows the look; the app is built from components.

## Proof

Each test names the requirement IDs it checks. `npm test` runs all of them and fails if any fails.

### How the tests run

| Layer | Command | Runs against | Speed |
| --- | --- | --- | --- |
| Backend unit and API | `npm run test:backend` (`uv run pytest`) | A new SQLite file in a temporary folder for each test, through FastAPI's test client. No server, no browser | Seconds |
| Frontend unit | `npm run test:frontend` (`vitest run`) | Components and helpers in a simulated browser (jsdom), with the API mocked | Seconds |
| End to end | `npm run test:e2e` (`playwright test`) | The real app: Playwright starts its own backend on 8001 and frontend on 5174 with `ACCOUNTABLE_DB` pointing at `data/test/e2e.db`, and drives the installed Google Chrome | A few minutes |
| Everything | `npm test` | All three, backend first, stopping at the first layer that fails | |

**Most rules are tested in the backend.** The business rules (stage changes, deletes, ghosts, the funnel, dashboard figures) are checked in pytest, where tests are fast and exact. End-to-end tests check that the screens are wired to those rules and that a salesperson can do each job, so they don't repeat every edge case.

**The real data is never touched.** Every test layer uses its own database file, set through `ACCOUNTABLE_DB`, and its own ports. A test helper refuses to start if that variable points at `data/accountable.db`.

**"Today" is fixed in tests.** The backend reads today's date through one function in `config.py`, which tests set to 2026-12-20 with `ACCOUNTABLE_TODAY`. The e2e servers start with the same value, so late deals, overdue follow-ups and sample dates come out the same on every run.

**Each test starts from known data.**

- Backend tests build only the records they need with small factories, so hand-worked figures stay easy to check. Seed and reset tests use the full sample data.
- Each e2e test starts by resetting the test database to sample data through a test-only endpoint, `POST /api/test/reset`. That endpoint exists only when `ACCOUNTABLE_TEST=1` is set, which the e2e config sets and `npm run dev` never does.

**Hand-worked numbers.** `test_dashboard.py` uses a fixed set of 10 deals and 6 activities, written out in a comment with the expected figures worked by hand (for example "open value $120,000, expected $54,500"). The test compares the API's figures against those numbers, never against a second copy of the same calculation.

**End-to-end tests act like a person.** They find things by their visible role and label ("button Add deal", "textbox Value"), not by CSS classes, so they also check that screens are labelled for screen readers. Drag and drop is tested with both the mouse and the keyboard.

**No silent failures.**

- Every e2e test listens for browser console errors and failed API requests, and fails if there are any (QA-2).
- Failing tests save a trace, screenshot and video in `test-results/`, which git ignores.
- E2E tests run one at a time, because they share one test database.
- A test that fails is fixed, or the code is fixed. Tests are never skipped, weakened or retried until they pass. A flaky test counts as a bug.

### Tests added in each phase

Each phase adds its tests in the same commit as its code, and the phase isn't done until `npm test` passes.

| Phase | Tests added | Gate |
| --- | --- | --- |
| 1 Skeleton | One placeholder test per layer; `start.spec.ts` checks the shell loads with no console errors | `npm test` runs all three layers and passes; `npm run dev` works on the Mac |
| 2 Data and rules | `test_schema`, `test_stage_rules`, `test_positions`, `test_deletes`, `test_contact_move`, `test_ghosts`, `test_timelines`, `test_seed`, `test_reset`, `test_persistence` | Every rule in spec §3 has a passing test |
| 3 API | `test_api_*`, `test_api_pipeline`, `test_dashboard`, `test_performance` | Every endpoint in spec §4 has a passing test, including its errors |
| 4 Frontend foundation | `format`, `stages`, `DataTable`, `OrgName` | Shared pieces tested before the screens use them |
| 5 Tables and timelines | `ContactForm`, `DealForm`, `DeleteDialog`; `organizations`, `contacts`, `deals`, `timeline` e2e specs | Every TBL, ORG, CON, DEAL-1 to DEAL-4, ACT and DEL requirement covered |
| 6 Pipeline | `totals`; `pipeline`, `pipeline-failure` e2e specs | Every PIPE requirement covered |
| 7 Dashboard and finish | `dashboard`, `persistence`, `look` e2e specs | Every requirement covered; then the full pass by hand |

### Requirement coverage check

At the end of phase 7, a short script lists every requirement ID in Part 1 of the spec and searches the tests for it. Any ID with no test is either given one or listed in `docs/STATUS.md` as checked by hand, with the reason. Today the hand-only ones are UI-5 (contrast), UI-6 (sharp and professional) and QA-3 (the full pass).

### Backend unit tests (pytest, `backend/tests/`)

| File | Checks |
| --- | --- |
| `test_schema.py` | Required fields and limits, foreign keys enforced, an activity on exactly one of contact or deal (DATA-1 to DATA-4) |
| `test_stage_rules.py` | Probability resets on stage change; a hand-set probability is kept until then; stage and probability changed together keep the typed one; stage-change entry recorded; Won/Lost set the close date to today; Won makes the contact a customer; leaving Won changes nothing else (DEAL-5 to DEAL-9, ACT-5) |
| `test_positions.py` | Drop at top, middle and bottom; dropping 60 times in the same gap stays in order through renumbering (PIPE-3) |
| `test_deletes.py` | Ghosting an organization keeps its contacts and deals; with `open_deals=lost` its open deals become Lost with timeline entries and today's close date, with `keep` they stay open, and without the choice the delete is refused; its won and lost deals still count on the dashboard; a contact on a deal can't be deleted (`409`); contact and deal deletes take their activities; activity delete takes only itself; preview counts and open value match (DEL-1 to DEL-7) |
| `test_ghosts.py` | Ghosts are left out of the Organizations list and pickers, and shown as deleted on contacts and deals (ORG-1, ORG-3, ORG-4) |
| `test_timelines.py` | Newest first; deal activities appear on the main contact's timeline and move with a new main contact; stage entries can't be edited or deleted (ACT-2, ACT-3, ACT-6) |
| `test_contact_move.py` | Changing a contact's organization with `move_open_deals` true moves only their open deals that were with the old organization; false moves none; won, lost and other-organization deals never move; missing choice gives `422`; no question needed when there are no such deals; all in one transaction (CON-3) |
| `test_api_organizations.py`, `test_api_contacts.py`, `test_api_deals.py`, `test_api_activities.py` | Create, read, edit, delete; search, sort both ways, paging; `422` with field messages (TBL-1 to TBL-6, DATA-5, CON-1, ACT-4, ACT-7) |
| `test_api_pipeline.py` | Columns in stage and position order; column and board totals and expected revenue; move changes stage and place in one call (PIPE-1, PIPE-2, PIPE-6) |
| `test_dashboard.py` | Every figure against a hand-worked data set for 3, 6 and 12 months: headline numbers, monthly revenue and deals won, open pipeline by stage, funnel, recent activity, overdue and upcoming follow-ups; figures change after a deal is won and a follow-up is added or marked done (DASH-2 to DASH-9) |
| `test_seed.py` | Sample data covers every stage, status and industry spread, has late deals and overdue and upcoming follow-ups, and dates move with "today" (SEED-1 to SEED-4) |
| `test_reset.py` | Without `--yes` and with "no", nothing changes; with yes, a backup file appears with the old data and the database holds fresh sample data (RUN-5) |
| `test_persistence.py` | Data written by one app instance is read by a new one on the same file (RUN-4) |
| `test_security.py` | Requests addressed to any host name other than `localhost` or `127.0.0.1` are refused, so a website can't reach the API through DNS rebinding |
| `test_performance.py` | With 500 organizations, 500 contacts and 500 deals, every list, the pipeline and the dashboard answer in under 300 ms (RUN-7) |

### Frontend unit tests (Vitest, next to the code)

| File | Checks |
| --- | --- |
| `lib/format.test.ts` | `$12,500`, `$1.2M`, `$371K`, dates, "3 days overdue", "Due Tue, Dec 22" (UI-4) |
| `lib/stages.test.ts` | Stage order, colours and probabilities match the spec (DEAL-5) |
| `pages/pipeline/totals.test.ts` | Column and board totals and expected revenue after a move, before the server answers (PIPE-6) |
| `forms/ContactForm.test.tsx` | Changing the organization of a contact with open deals shows one question naming all of them, with Move and Keep; no question when there are none (CON-3) |
| `forms/DealForm.test.tsx` | Choosing a contact fills the organization, which can then be changed; required fields and API field errors shown (DEAL-4, DATA-5) |
| `components/DeleteDialog.test.tsx` | Wording and counts for each kind; an organization with open deals shows their count and value with Mark them as Lost and Keep them open; the refused contact delete lists the deals (DEL-1, DEL-3, DEL-7) |
| `components/OrgName.test.tsx` | A ghost is struck through with "(deleted)" (ORG-3) |
| `components/DataTable.test.tsx` | Search box, sort toggling, paging controls (TBL-1 to TBL-3) |

### End-to-end tests (Playwright with installed Chrome, `e2e/`)

Every test fails if the browser console shows an error (QA-2).

| File | Checks |
| --- | --- |
| `start.spec.ts` | Opens on the dashboard with sample data on every screen (RUN-3, DASH-1, SEED-1) |
| `organizations.spec.ts` | Add, search, sort, page, edit; open the record page; delete makes a ghost shown as deleted on its contacts and deals; deleting one with open deals and choosing Mark them as Lost moves them to the Lost column and lowers the pipeline totals, and choosing Keep them open leaves them (TBL, ORG-1 to ORG-4, DEL-2, DEL-7) |
| `contacts.spec.ts` | Add, filter by status, edit; move a contact to another organization and choose Move, then check their open deals show the new organization and their won deals don't; do it again choosing Keep; try to delete a contact on a deal and see the refusal; delete a contact with no deals (CON-1 to CON-3, DEL-3, DEL-4) |
| `deals.spec.ts` | Add with the organization filled from the contact; late badge shown; edit; delete (DEAL-1 to DEAL-4, DEL-5) |
| `pipeline.spec.ts` | Drag between columns changes stage and probability and the deals list shows both; drag within a column stays after a reload; totals change at once; add a deal in a column; a deal won makes its contact a customer; keyboard drag works (PIPE-1 to PIPE-6, DEAL-6 to DEAL-8) |
| `pipeline-failure.spec.ts` | With the move request made to fail, the card goes back and a message shows (PIPE-7) |
| `timeline.spec.ts` | Log a call with a follow-up on a deal; it shows on the deal and its main contact, newest first; edit and delete it; stage changes appear by themselves (ACT-1 to ACT-6) |
| `dashboard.spec.ts` | Period picker changes the charts; follow-up marked done from the dashboard disappears; winning a deal and adding a follow-up change the figures (DASH-2 to DASH-9, ACT-7) |
| `persistence.spec.ts` | Changes survive a reload and a restart of the test servers (RUN-4) |
| `look.spec.ts` | Screenshots of every screen saved for the comparison with mockup 4; fonts loaded with no network (UI-1, UI-2, RUN-2) |

### By hand

- **Reset:** run `npm run seed`, answer no, then yes; check the backup in `data/backups/` (RUN-5).
- **Contrast:** check every text colour pair against the tokens table in spec §6 (UI-5).
- **Offline:** turn off Wi-Fi on the Mac, restart `npm run dev`, and check fonts and every screen still work (RUN-2).

### The full pass by hand (QA-3)

This happens after `npm test` passes in phase 7, before Kaushik sees the app.

1. Kaushik runs `npm install`, `uv sync`, `npm run seed -- --yes` and `npm run dev` on the Mac.
2. The builder uses the app in the Claude desktop app's built-in browser at `http://localhost:5173`, working through a checklist with one line per requirement in Part 1 of the spec. It does each job the way a salesperson would: find a lead, log a call, set a follow-up, move the deal through the pipeline, win it, check the dashboard changed.
3. On each screen it checks by eye against mockup 4 and the brand, and checks the browser console is empty.
4. It also tries the awkward cases: empty search results, a form with every field wrong, a very long organization name, deleting the last contact of an organization, a column with no cards, the 3-month view.
5. Anything found is fixed with a test that would have caught it, and `npm test` is run again.
6. The checklist, with what was found and fixed, goes into `docs/STATUS.md`.
7. Only then is it handed to Kaushik to try himself.
