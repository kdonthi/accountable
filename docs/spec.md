# Spec: the Accountable MVP

This spec turns `docs/intent.md` into something to build and test against. Where the intent leaves a choice open, this spec makes it and marks it **Decision**. Anything that needs the product owner's answer before building is listed under [Blockers and concerns](#blockers-and-concerns) at the end.

Sources: `docs/intent.md`, `docs/TECH_STACK.md`, the brand skill (`.claude/skills/brand`). If they disagree, the intent wins on behaviour and the brand wins on looks.

## 1. Scope

In: a single-user sales CRM running locally, with five sections (Dashboard, Organizations, Contacts, Deals, Pipeline), four kinds of record, activities with follow-ups, sample data, a reset command, and a full test suite.

Out (from the intent): sign-in and several users, dark mode, phone layouts, AI, email/calendar/phone integrations, currencies other than US dollars, reports beyond the dashboard, tags or custom fields, editable pipeline stages, import and export, group delete, restoring a deleted organization.

## 2. Repository layout

```
package.json          npm scripts; frontend/ is an npm workspace
pyproject.toml        Python project (uv), with uv.lock
backend/              FastAPI app, SQLAlchemy Core, sample data, pytest tests
frontend/             React + Vite + TypeScript, Vitest tests
e2e/                  Playwright Test, uses the installed Google Chrome
data/                 accountable.db and backups/ (git-ignored)
docs/                 intent, spec, tech stack, brand, status
```

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the backend and frontend together and prints the address to open. Creates and fills the database with sample data if there isn't one. |
| `npm test` | Runs the backend, frontend and e2e tests against a separate test database. Fails if any test fails. |
| `npm run seed` | Asks "This replaces all your data with the sample data. A backup is saved first. Continue? (y/N)". On yes, copies the current database to `data/backups/accountable-YYYY-MM-DD-HHMMSS.db`, then rebuilds it with fresh sample data. `npm run seed -- --yes` skips the question, for scripts and tests. |

**Decision:** the backend runs on port 8000 and the frontend on port 5173. The frontend proxies `/api` to the backend. If a port is taken, the command stops with a clear message instead of picking another port.

**Decision:** backups are kept until the user deletes them; none are removed automatically.

## 3. Data model

All tables have `id` (integer), `created_at` and `updated_at` (UTC timestamps). Dates without a time (close dates, follow-up dates) are stored as `YYYY-MM-DD` and compared with today's date on the user's computer.

### organizations

| Field | Type | Rules |
| --- | --- | --- |
| name | text | Required, 1 to 200 characters |
| website | text | Optional; a URL, `https://` added if missing |
| industry | text | Optional, free text with suggestions from existing values |
| notes | text | Optional |
| deleted_at | timestamp | Set when the organization is deleted (a "ghost") |

### contacts

| Field | Type | Rules |
| --- | --- | --- |
| first_name, last_name | text | First name required |
| email | text | Optional; must look like an email address |
| phone | text | Optional, free text |
| job_title | text | Optional |
| organization_id | → organizations | Required |
| status | `lead` \| `qualified` \| `customer` | Required, defaults to `lead` |

### deals

| Field | Type | Rules |
| --- | --- | --- |
| name | text | Required |
| organization_id | → organizations | Required; filled in from the main contact, can be changed |
| contact_id | → contacts | Required (the main contact) |
| stage | `new` \| `qualified` \| `proposal` \| `negotiation` \| `won` \| `lost` | Required, defaults to `new` |
| value_cents | integer | Required, 0 or more, US dollars stored in cents |
| probability | integer 0–100 | Defaults to the stage's usual probability |
| probability_overridden | boolean | True when set by hand; reset to false on any stage change |
| close_date | date | Required |
| position | real | Order within its pipeline column; lower is higher on the board |

Usual probabilities: New 10, Qualified 25, Proposal 50, Negotiation 75, Won 100, Lost 0.

**Open** means a stage other than Won or Lost. A deal is **late** when it is open and its close date is before today.

### activities

| Field | Type | Rules |
| --- | --- | --- |
| type | `note` \| `call` \| `email` \| `stage_change` | `stage_change` is only ever created by the system |
| contact_id | → contacts | Exactly one of contact_id and deal_id is set |
| deal_id | → deals | |
| description | text | Required for note, call and email |
| occurred_at | timestamp | Defaults to now; editable |
| follow_up_date | date | Optional |
| follow_up_done | boolean | Defaults to false |
| from_stage, to_stage | text | Only for `stage_change` |

**Decision:** stage-change entries are activities so they sit in the same timeline and recent-activity feed. They can't be edited or deleted on their own, and they never have a follow-up.

**Decision:** a deal activity shows in its main contact's timeline by looking up the deal's current main contact when the timeline is read. If the deal's main contact changes, the deal's activities move to the new contact's timeline.

## 4. Business rules

### Stage changes

These apply to every stage change, whether it comes from a drag on the board, the edit form, or adding a deal straight into a column:

1. The deal's probability becomes the new stage's usual probability, and `probability_overridden` becomes false. **Decision:** if the edit form changes both the stage and the probability in one save, the typed probability wins and is marked as overridden.
2. A `stage_change` activity is recorded: "Moved from Proposal to Negotiation". A deal added straight into a column records "Created in Qualified".
3. Moving into Won or Lost sets the close date to today. The user can change it afterwards.
4. Moving into Won sets the main contact's status to customer.
5. **Decision:** moving a deal out of Won or Lost back to an open stage leaves the close date as it is and does not change the contact's status back.

Dragging a card within its own column changes only its `position` and records nothing in the timeline.

### Deleting

Every delete asks first, in a dialog that says what will happen to linked records, with the counts:

- **Organization:** "Delete Northwind Traders? It will be hidden from Organizations. Its 4 contacts and 3 deals stay, and will show it as deleted." Sets `deleted_at`. A ghost organization is left out of the Organizations table and out of the organization pickers in forms. Wherever a contact or deal shows it, the name appears struck through with "(deleted)".
- **Contact:** "Delete Jane Doe? Her 5 activities and follow-ups will be deleted too." Deletes the contact and its own activities. If the contact is the main contact on any deal, the delete is refused instead: "Jane Doe is the main contact on 3 deals. Change their main contact first.", with links to those deals. The backend refuses it too, with `409`.
- **Deal:** "Delete Website redesign? Its 6 activities and follow-ups will be deleted too." Deletes the deal and its activities.
- **Activity:** "Delete this call?" Deletes that activity only.

Deletes of contacts, deals and activities are permanent. Deletes happen in one database transaction.

### Validation

The backend checks every rule above and returns `422` with a message for each failing field. The frontend shows the message under the field. Nothing is saved when any field fails.

## 5. API

JSON over HTTP under `/api`. Money is sent as integer cents. Dates are `YYYY-MM-DD`.

| Method and path | Purpose |
| --- | --- |
| `GET /api/organizations?q=&sort=&order=&page=&page_size=` | Table list; ghosts left out |
| `POST /api/organizations` · `GET/PATCH/DELETE /api/organizations/{id}` | Create, read (with its contacts and deals), edit, delete (ghost) |
| `GET /api/contacts?q=&status=&sort=&order=&page=&page_size=` | Table list, filterable by status |
| `POST /api/contacts` · `GET/PATCH/DELETE /api/contacts/{id}` | Read includes organization, deals and timeline |
| `GET /api/deals?q=&stage=&sort=&order=&page=&page_size=` | Table list, with `is_late` on each row |
| `POST /api/deals` · `GET/PATCH/DELETE /api/deals/{id}` | Read includes organization, main contact and timeline |
| `POST /api/deals/{id}/move` | Body `{stage, before_id, after_id}`; changes stage and/or position in one call |
| `GET /api/pipeline` | All deals grouped by stage in position order, with totals per column and for the board |
| `POST /api/activities` · `PATCH/DELETE /api/activities/{id}` | Log, edit, delete; PATCH also marks a follow-up done |
| `GET /api/dashboard?months=3\|6\|12` | All dashboard figures in one response |
| `GET /api/delete-preview/{kind}/{id}` | The counts the delete dialog shows |

List responses: `{items, total, page, page_size}`. **Decision:** page size 25, choosable as 10, 25 or 50. Search matches anywhere in the name fields, email, organization name and deal name, ignoring case.

## 6. Screens

### Layout

A left sidebar with the five sections and the Accountable name, and a content area on the light page background. Each screen has a heading and, where it applies, an "Add …" button on the right. Designed for laptop and desktop widths from 1280 px; it should still work at 1024 px.

### Dashboard

- Period picker: 3, 6 or 12 months, starting at 12, applied to the month-by-month charts.
- Headline figures: open pipeline value, expected revenue (sum of value × probability of open deals), revenue won in the period, deals won in the period, late deals.
- **Line chart:** revenue won per month over the period.
- **Bar chart:** deals won per month over the period (with deals lost alongside if it reads well).
- **Funnel:** value that reached each stage, New to Won. A deal counts in every stage up to the furthest open stage it has reached, according to its stage-change history.
- **Pipeline visual:** open value per stage, with expected revenue.
- **Recent activity:** the 10 latest activities, including stage changes, each linked to its contact or deal.
- **Follow-ups:** follow-ups not done, overdue first then by date, with "Mark done" on each. Overdue ones are marked in Raspberry and say how many days overdue.

Months follow the close date of won deals, in the computer's local time.

### Organizations, Contacts, Deals

Each is a table using a mature table library, with:

- a search box, sortable column headings, paging;
- an "Add" button opening a form in a side panel;
- edit and delete on each row;
- clicking a row opens the record's page.

| Table | Columns |
| --- | --- |
| Organizations | Name, industry, website, contacts, open deals, open value |
| Contacts | Name, organization, job title, email, phone, status (with a filter: all, lead, qualified, customer) |
| Deals | Name, organization, main contact, stage, value, probability, close date. Late deals show a Raspberry "Late" badge and the close date in Raspberry. |

Record pages:

- **Organization:** details, its contacts, its deals.
- **Contact:** details, organization, deals they are the main contact on, and the timeline.
- **Deal:** details, organization, main contact, and the timeline.

The timeline is newest first and has a "Log activity" form (type, description, when, optional follow-up date). Each entry can be edited or deleted, apart from stage changes, and a follow-up can be marked done from the timeline.

### Pipeline

- One column per stage, left to right: New, Qualified, Proposal, Negotiation, Won, Lost.
- Each column header shows the count, total value and expected revenue. The board header shows total value and expected revenue of open deals.
- Each card shows the deal name, organization, value and close date. Late cards show a Raspberry "Late" badge.
- Drag and drop uses a mature library (for example dnd-kit). A card can be dropped anywhere in any column and stays there. Totals update the moment it's dropped. If saving fails, the card returns to where it was and a message says it couldn't be saved.
- Each column has "Add deal", which opens the deal form at that stage.
- Columns scroll on their own so long Won and Lost columns don't stretch the page. The board scrolls sideways if the window is narrow.
- Drag and drop also works from the keyboard.

## 7. Look and feel

From the brand skill. Light mode only.

### Type

Fonts are bundled with the app (via `@fontsource` packages), not loaded from Google Fonts, because the app must work offline.

- Instrument Sans for headings, labels and body.
- Instrument Serif only as an accent, for example the empty-state lines.
- JetBrains Mono for money, numbers, dates and identifiers in tables and figures, with tabular figures so columns line up.

### Colour

| Use | Colour |
| --- | --- |
| Page background | `#F0F4F5` |
| Panels and cards | White, rounded corners, no outline, a soft shadow at most |
| Text | Midnight `#073B4C` |
| Primary buttons, focus, selected nav | Sea Green `#06D6A0` with Midnight text |
| Information (links, info notices) | Cerulean `#118AB2` |
| Alerts: late, overdue, delete | Raspberry `#EF476F` |

Sea Green, Marigold and Coral are too light for small text on white. For text and thin lines on light backgrounds use these darker versions, which pass WCAG AA (4.5:1) on both white and the page background:

| Brand colour | Text version | Contrast on white |
| --- | --- | --- |
| Sea Green `#06D6A0` | `#047857` | 5.5:1 |
| Marigold `#FFC145` | `#8A5A00` | 5.9:1 |
| Coral `#F78C6B` | `#B4472A` | 5.4:1 |
| Raspberry `#EF476F` | `#C2264A` | 5.7:1 |

Chart and stage colours, following the brand's order (Sea Green, Marigold, Coral, then Cerulean, then Raspberry):

- Single-series charts (revenue won, deals won): Sea Green.
- When two series sit together (won and lost): Sea Green and Coral.
- Pipeline stages: the four open stages in Sea Green, Marigold, Coral and Cerulean; Won in a darker Sea Green; Lost in a Midnight tint. Raspberry is kept for late and overdue only. See concern C4.

### Avoid

No borders along one edge of a panel, no single rule across the top of the page, gradients used rarely if at all.

### Words

Plain business English, short labels, no exclamation marks. Money always shows its currency: **Decision:** `$12,500` in tables and cards, `$1.2M` in chart axes and headline figures, with a "All amounts in US dollars" note on the dashboard. Empty states say what to do: "No deals yet. Add one to get started."

## 8. Sample data

Built by the seed code each time, with dates counted from the day it's loaded:

- 12 organizations across at least 6 industries.
- 40 contacts: about half leads, a quarter qualified, a quarter customers.
- 45 deals across every stage: won and lost deals spread over the past 12 months, open deals closing over the next 4 months, and at least 4 open deals that are late. Values from $2,000 to $250,000.
- Stage-change history for every deal that isn't New, so the funnel and timelines are filled.
- 80 activities across contacts and deals, with at least 3 follow-ups overdue, 3 due in the next week, and some done.
- One ghost organization, so the deleted state is visible.

Names, companies and emails are clearly made up (for example `@example.com` addresses).

## 9. Tests

- **Backend (pytest):** every rule in section 4, every endpoint's happy path and validation errors, dashboard figures checked against hand-worked numbers, sample-data relative dates, reset backup.
- **Frontend (Vitest):** money and date formatting, totals on the board after a move, form validation, the delete dialog wording.
- **End to end (Playwright, installed Chrome):** start on the dashboard; add, search, sort, edit and delete in each table; ghost an organization; filter contacts; drag a card between and within columns and check it after a reload; log an activity with a follow-up and mark it done from the dashboard; win a deal and check the contact becomes a customer and the dashboard changes. Every e2e test fails on any browser console error.

After `npm test` passes, the builder does the full pass by hand in a real browser (success criterion 8), checks every screen by eye against this spec and the brand, fixes what it finds, and only then hands it to Kaushik.

## 10. How the success criteria are met

| Criterion | Covered by |
| --- | --- |
| 1 Setup and first run | `docs/STATUS.md` setup steps, `npm run dev`, sample data on first start |
| 2 Tables, persistence, reset, ghosts | Sections 4, 5, 6; `npm run seed` |
| 3 Status filter, linked records | Contacts filter; record pages |
| 4 Pipeline | Section 6 Pipeline; `/api/deals/{id}/move` |
| 5 Timelines and follow-ups | Activities, stage changes, dashboard follow-ups |
| 6 Dashboard figures | `/api/dashboard` and its tests |
| 7 Look | Section 7 |
| 8 Real use | Section 9, the hand-run pass |

## Blockers and concerns

### Resolved blockers

**B1. Deleting a contact who is the main contact on deals.** Resolved: the delete is refused until those deals have another main contact (section 4).

**B2. Running the full browser pass.** Resolved: the shell available to the builder runs in a Linux VM (arm64, Node 22, no Chrome, Playwright's browser downloads blocked) that shares the project folder with the Mac. Installing packages there would put Linux builds into the Mac's `node_modules`, so the app is installed and run on the Mac only. For the hand-run pass, Kaushik runs `npm install`, `uv sync` and `npm run dev` on the Mac, and the builder uses the app at `http://localhost:5173` in the Claude desktop app's built-in browser, which runs on the Mac. The builder reports what it found and fixed before handing over.

### Concerns (decided in this spec, flag if you disagree)

**C1. Fonts and offline use.** The brand says Google Fonts, but the intent says no internet is needed. The spec bundles the same fonts with the app instead.

**C2. White text on Cerulean and Raspberry.** The brand puts white text on both, but the contrast is 4.0:1 and 3.6:1, below the 4.5:1 needed for normal-size text. The spec uses them for large or bold text only (badges at 14 px bold, buttons) and uses the darker Raspberry `#C2264A` for small text.

**C3. Funnel definition.** "How much value reaches each stage" needs stage history. Lost deals count up to the stage they reached before being lost. The sample data has to include that history. The figure will differ from the pipeline visual, which shows where open deals are now.

**C4. Six stages, five brand colours.** Raspberry is kept for late and overdue so alerts stand out, which leaves Won and Lost on a darker Sea Green and a Midnight tint. Worth a look on the first screenshots.

**C5. Reset confirmation in scripts.** `npm run seed` asks a question, which would hang tests and scripts, so it takes `--yes`. Tests never touch the real database anyway.

**C6. Moving a deal out of Won.** The spec doesn't change the contact back from customer and leaves the close date alone (section 4, rule 5).

**C7. Stage-change entries.** They can't be edited or deleted on their own, since they're the record of what happened.

**C8. Ghost organizations in forms.** A ghost can't be chosen for a new contact or deal. A contact or deal already linked to one keeps it until edited. A new organization may reuse a ghost's name.

**C9. Port clashes.** If 8000 or 5173 is in use, `npm run dev` stops with a message rather than choosing another port, so the address in `docs/STATUS.md` always works.

**C10. Repository housekeeping.** `docs/intent.md` has an uncommitted change (the testing order in criterion 8), and `.agents/`, `.claude/`, `.codex/` and `.mcp.json` are untracked. `data/` must be added to `.gitignore` before the first database is created, so real data never gets committed.
