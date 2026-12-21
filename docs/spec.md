# Spec: the Accountable MVP

This spec turns `docs/intent.md` into something to build and test against. It has two parts:

- **Part 1: Requirements** says *what* the MVP must do, as numbered statements that can each be checked (for example `DEL-3`). The plan, the tests and the review point back to these IDs.
- **Part 2: Design** says *how*: commands, data model, API, screens, look and feel, sample data and tests.

Where the intent leaves a choice open, this spec makes it and marks it **Decision**. Sources: `docs/intent.md`, `docs/TECH_STACK.md` and the brand skill (`.claude/skills/brand`). If they disagree, the intent wins on behaviour and the brand wins on looks.

## Concerns

### Resolved blockers

**B1. Deleting a contact who is the main contact on deals.** The delete is refused until those deals have another main contact (`DEL-3`).

**B2. Running the full browser pass.** The builder's shell runs in a Linux VM (arm64, Node 22, no Chrome, Playwright's browser downloads blocked) that shares the project folder with the Mac. Installing packages there would put Linux builds into the Mac's `node_modules`, so the app is installed and run on the Mac only. For the hand-run pass (`QA-3`), Kaushik runs `npm install`, `uv sync` and `npm run dev` on the Mac, and the builder uses the app at `http://localhost:5173` in the Claude desktop app's built-in browser, which runs on the Mac. The builder reports what it found and fixed before handing over.

### Concerns decided in this spec (flag if you disagree)

**C1. Fonts and offline use.** The brand says Google Fonts, but the app must work without internet. The same fonts are bundled with the app instead.

**C2. White text on Cerulean and Raspberry.** The brand puts white text on both, but the contrast is 4.0:1 and 3.6:1, below the 4.5:1 needed for normal-size text. They're used for large or bold text only (badges at 14 px bold, buttons), and the darker Raspberry `#C2264A` is used for small text.

**C3. Funnel definition.** "How much value reaches each stage" needs stage history. Lost deals count up to the stage they reached before being lost. The sample data includes that history. The funnel will differ from the pipeline visual, which shows where open deals are now.

**C4. Six stages, five brand colours.** Raspberry is kept for late and overdue so alerts stand out, which leaves Won and Lost on a darker Sea Green and a Midnight tint. Worth a look on the first screenshots.

**C5. Reset confirmation in scripts.** `npm run seed` asks a question, which would hang tests and scripts, so it takes `--yes`. Tests never touch the real database anyway.

**C6. Moving a deal out of Won.** The contact stays a customer and the close date is left alone (`DEAL-9`).

**C7. Stage-change entries.** They can't be edited or deleted on their own, since they're the record of what happened (`ACT-6`).

**C8. Ghost organizations in forms.** A ghost can't be chosen for a new contact or deal. A contact or deal already linked to one keeps it until edited. A new organization may reuse a ghost's name (`ORG-4`).

**C9. Port clashes.** If 8000 or 5173 is in use, `npm run dev` stops with a message rather than choosing another port, so the address in `docs/STATUS.md` always works (`RUN-2`).

**C10. Real data in git.** `data/` must be in `.gitignore` before the first database is created, so real data never gets committed (`RUN-6`).

**C11. Open deals of a deleted organization.** Kept open, they would still count in the pipeline and could stay late forever. So the delete dialog lists them and lets the user mark them Lost or keep them open (`DEL-7`).

**C12. A contact who changes organization.** A deal stores its own organization, so by default it would stay behind. Sometimes the deal goes with the person and sometimes it doesn't, so the user is asked once for all of that contact's open deals (`CON-3`).

# Part 1: Requirements

**Scope.** A single-user sales CRM running locally, with five sections (Dashboard, Organizations, Contacts, Deals, Pipeline), four kinds of record, activities with follow-ups, sample data and a reset command.

**Not in the MVP** (from the intent): sign-in and several users, dark mode, phone layouts, AI, email/calendar/phone integrations, currencies other than US dollars, reports beyond the dashboard, tags or custom fields, editable pipeline stages, import and export, group delete, restoring a deleted organization.

Terms used below:

- **Open** means a deal at any stage other than Won or Lost.
- **Late** means an open deal whose close date is before today.
- **Expected revenue** of a set of deals is the sum of each deal's value × its probability of close.
- A **ghost** is a deleted organization, kept so its contacts and deals still point to it.

## Running and data (RUN)

- **RUN-1** Accountable starts with one documented command that works on Mac, Linux and Windows, after the one-time setup in `docs/STATUS.md` (Node.js and uv).
- **RUN-2** It runs on the user's computer at a fixed address, and needs no internet connection to use.
- **RUN-3** On first start, with no database, it creates one filled with the sample data and opens on the dashboard.
- **RUN-4** Every change is saved at once and is still there after a browser refresh and after a restart.
- **RUN-5** One documented command resets the data to fresh sample data. It asks for confirmation first, and saves a backup copy of the current database before replacing it.
- **RUN-6** The database and backups are never committed to git.
- **RUN-7** It handles a few hundred organizations, contacts and deals without slowing down.

## Records and fields (DATA)

- **DATA-1** An organization has a name (required), website, industry and notes.
- **DATA-2** A contact has a first name (required), last name, email, phone, job title, an organization (required) and a status: lead, qualified or customer (required, starts as lead).
- **DATA-3** A deal has a name, an organization, a main contact, a stage, a value in US dollars, a probability of close and a close date. All are required.
- **DATA-4** An activity has a type (note, call or email), the one contact or deal it relates to, a description, when it happened, and optionally a follow-up date and whether the follow-up is done.
- **DATA-5** A form that breaks a rule is not saved, and says which field is wrong and why.

## Tables (TBL)

These apply to the Organizations, Contacts and Deals tables.

- **TBL-1** Each table has a search box that finds records as you type.
- **TBL-2** Clicking a column heading sorts by it; clicking again reverses the order.
- **TBL-3** Each table has paging.
- **TBL-4** Each table has a way to add a new record.
- **TBL-5** Each row can be edited and deleted.
- **TBL-6** Clicking a row opens that record's page.

## Organizations (ORG)

- **ORG-1** The Organizations table lists every organization that isn't a ghost.
- **ORG-2** An organization's page shows its details, its contacts and its deals.
- **ORG-3** Wherever a contact or deal shows a ghost organization, its name is marked as deleted.
- **ORG-4** A ghost can't be chosen for a new or edited contact or deal.

## Contacts (CON)

- **CON-1** The Contacts table can be filtered by status: all, lead, qualified or customer.
- **CON-2** A contact's page shows their details, their organization, the deals they're the main contact on, and their timeline.
- **CON-3** When a contact's organization is changed and they're the main contact on open deals with their old organization, the user is asked once whether to move all of those deals to the new organization or keep them. Won and lost deals never move.

## Deals (DEAL)

- **DEAL-1** The Deals table shows each deal's stage, value, probability and close date.
- **DEAL-2** A late deal stands out in the table and on its pipeline card.
- **DEAL-3** A deal's page shows its details, organization, main contact and timeline.
- **DEAL-4** Choosing a deal's main contact fills in their organization as the deal's organization. It can then be changed, for example when the contact is a consultant.
- **DEAL-5** Each stage has a usual probability: New 10%, Qualified 25%, Proposal 50%, Negotiation 75%, Won 100%, Lost 0%. A new deal starts with its stage's usual probability.
- **DEAL-6** When a deal changes stage, it takes the new stage's usual probability. A probability set by hand is kept until the next stage change.
- **DEAL-7** When a deal moves to Won or Lost, its close date becomes today. It can still be changed by hand.
- **DEAL-8** When a deal moves to Won, its main contact's status becomes customer.
- **DEAL-9** When a deal moves out of Won or Lost, its close date and its contact's status stay as they are.

## Pipeline (PIPE)

- **PIPE-1** The board has one column per stage, in order: New, Qualified, Proposal, Negotiation, Won, Lost. Each deal is a card in its stage's column.
- **PIPE-2** Dragging a card to another column changes the deal's stage, with all the effects in DEAL-6 to DEAL-9.
- **PIPE-3** A card can be dropped anywhere in any column, including higher or lower in its own column, and stays exactly there after a refresh.
- **PIPE-4** A new deal can be added straight into a column, at that stage.
- **PIPE-5** The Won and Lost columns show every won and lost deal. Long columns scroll comfortably.
- **PIPE-6** The board shows the total value and expected revenue of its open deals, and each column shows its own. All of them change the moment a card is dropped.
- **PIPE-7** If a move can't be saved, the card goes back where it was and the user is told.

## Activities and timelines (ACT)

- **ACT-1** An activity can be logged from any contact or deal page, with an optional follow-up date.
- **ACT-2** A timeline shows a record's activities, newest first.
- **ACT-3** An activity logged on a deal also shows in the timeline of the deal's main contact.
- **ACT-4** Activities can be edited and deleted.
- **ACT-5** When a deal changes stage, an entry such as "Moved from Proposal to Negotiation" appears by itself in its timeline and in the dashboard's recent activity.
- **ACT-6** Stage-change entries can't be edited or deleted on their own.
- **ACT-7** A follow-up can be marked done from the dashboard or from the timeline.

## Deleting (DEL)

- **DEL-1** Every delete asks first, and says what will happen to the records linked to the one being deleted.
- **DEL-2** Deleting an organization makes it a ghost: it leaves the Organizations table, and its contacts and deals stay. There's no way to restore it in the MVP.
- **DEL-3** A contact who is the main contact on any deal can't be deleted. The user is told which deals to change first.
- **DEL-4** Deleting a contact also deletes their own activities and follow-ups.
- **DEL-5** Deleting a deal also deletes its activities and follow-ups.
- **DEL-6** Deleting an activity deletes only that activity.
- **DEL-7** When an organization with open deals is deleted, the user chooses whether those deals are marked Lost or kept open. Won and lost deals always keep counting in the figures, whatever happens to their organization.

## Dashboard (DASH)

- **DASH-1** The dashboard is the landing page.
- **DASH-2** A period picker chooses 3, 6 or 12 months for the month-by-month charts, starting at 12.
- **DASH-3** It shows deals won and revenue won month by month over the period.
- **DASH-4** It shows the open pipeline's value and expected revenue.
- **DASH-5** It shows a sales funnel: how much value reached each stage.
- **DASH-6** It shows recent activity, including stage changes.
- **DASH-7** It shows follow-ups not yet done, separating overdue ones from upcoming ones.
- **DASH-8** It has at least a line chart, a bar chart and a visual of the pipeline.
- **DASH-9** Every figure matches the data, and changes straight away when a deal is won or a follow-up is added or marked done.

## Sample data (SEED)

- **SEED-1** The sample data fills every screen: organizations across several industries, contacts at every status, deals at every stage, and activities.
- **SEED-2** It includes deals won and lost over the past months, deals closing in the months ahead, and some late deals.
- **SEED-3** It includes follow-ups due soon and some overdue.
- **SEED-4** Its dates are set relative to the day it's loaded, so it looks current whenever it's loaded or reset. Once loaded, they're ordinary fixed dates. Dates entered by the user are always fixed.

## Look and wording (UI)

- **UI-1** Every screen follows the brand: its fonts, colours and surfaces, and what it says to avoid.
- **UI-2** Light mode only, designed for laptop and desktop screens.
- **UI-3** Text is plain business English with short labels and no exclamation marks.
- **UI-4** Money always shows its currency.
- **UI-5** Text meets WCAG AA contrast (4.5:1 for normal text, 3:1 for large text).
- **UI-6** Every screen is sharp, modern and professional. The dashboard is visually stunning.

## Quality (QA)

- **QA-1** `npm test` runs every unit and end-to-end test and fails if any fails. The tests use a database of their own.
- **QA-2** The browser console shows no errors on any screen.
- **QA-3** Before it's called done, the builder uses it end to end in a real browser, the way a salesperson would, covering every requirement above and checking each screen by eye. The builder fixes what it finds, and only then hands it to Kaushik to try himself.

## How the success criteria are met

| Intent success criterion | Requirements |
| --- | --- |
| 1 Setup and first run | RUN-1, RUN-2, RUN-3, SEED-1, DASH-1 |
| 2 Tables, persistence, reset, ghosts | TBL-1 to TBL-6, RUN-4, RUN-5, DEL-1, DEL-2, ORG-3 |
| 3 Status filter, linked records | CON-1, CON-2, CON-3, ORG-2, DEAL-3 |
| 4 Pipeline | PIPE-1 to PIPE-7, DEAL-1, DEAL-2, DEAL-6 |
| 5 Timelines and follow-ups | ACT-1 to ACT-7, DASH-7 |
| 6 Dashboard figures | DASH-3 to DASH-9 |
| 7 Look | UI-1 to UI-6, DASH-8 |
| 8 Real use | QA-1 to QA-3 |

# Part 2: Design

## 1. Repository layout and commands

```
package.json          npm scripts; frontend/ is an npm workspace
pyproject.toml        Python project (uv), with uv.lock
backend/              FastAPI app, SQLAlchemy Core, sample data, pytest tests
frontend/             React + Vite + TypeScript, Vitest tests
e2e/                  Playwright Test, uses the installed Google Chrome
data/                 accountable.db and backups/ (git-ignored)
docs/                 intent, spec, ERD, tech stack, brand, status
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the backend and frontend together and prints the address to open. Creates and fills the database with sample data if there isn't one. |
| `npm test` | Runs the backend, frontend and e2e tests against a separate test database. Fails if any test fails. |
| `npm run seed` | Asks "This replaces all your data with the sample data. A backup is saved first. Continue? (y/N)". On yes, copies the current database to `data/backups/accountable-YYYY-MM-DD-HHMMSS.db`, then rebuilds it with fresh sample data. `npm run seed -- --yes` skips the question, for scripts and tests. |

**Decision:** the backend runs on port 8000 and the frontend on port 5173, and the frontend proxies `/api` to the backend. If a port is taken, the command stops with a clear message instead of picking another port.

**Decision:** backups are kept until the user deletes them; none are removed automatically.

## 2. Data model

All tables have `id` (integer), `created_at` and `updated_at` (UTC timestamps). Dates without a time (close dates, follow-up dates) are stored as `YYYY-MM-DD` and compared with today's date on the user's computer.

### How the records relate

An organization's people are its **contacts** (they could be called its users, but "user" is kept for people who sign in to Accountable later). A deal is made between one of those contacts and a **salesperson** on our side.

In the MVP there is one salesperson, the person using Accountable, so there's no salesperson table yet. It comes with the later intent for a sales team and sign-in, and is drawn here marked "later" so the MVP's tables don't block it.

![Accountable entity relationship diagram: each line joins a primary key to the foreign key that points to it](erd.svg)

Each line runs from a primary key (`id`) to the exact foreign key field that holds it. The bar marks the "one" end and the crow's foot the "many" end. Dashed means later. The diagram's source is `docs/erd.svg`.

- An organization has many contacts, and each contact belongs to one organization.
- A deal is with one organization and one main contact, usually at that organization. The deal's organization can differ, for example when the contact is a consultant.
- A contact can be the main contact on many deals.
- **Later:** each deal is owned by one salesperson, who can own many deals. When this is added, the MVP's existing deals go to the first salesperson. A salesperson who leaves is set inactive, not deleted, so their past deals keep an owner.
- Activities are left out of this diagram; their links are in the tables below.

#### The linking fields

| Field | Points to | Kind | Required | When the record it points to is deleted |
| --- | --- | --- | --- | --- |
| `contacts.organization_id` | `organizations.id` | many contacts → one organization | Yes | Organizations are never removed, only made ghosts, so the link stays and shows the name as deleted |
| `deals.organization_id` | `organizations.id` | many deals → one organization | Yes | Same as above |
| `deals.contact_id` | `contacts.id` | many deals → one main contact | Yes | The contact can't be deleted while any deal points to it (`409`) |
| `deals.owner_id` *(later)* | `salespeople.id` | many deals → one salesperson | Yes, once added | Salespeople are made inactive, not deleted, so the link stays |
| `activities.contact_id` | `contacts.id` | many activities → one contact | One of these two | The contact's activities are deleted with it |
| `activities.deal_id` | `deals.id` | many activities → one deal | | The deal's activities are deleted with it |

- `deals.organization_id` is filled in from `contacts.organization_id` of the chosen main contact when the deal is created, and can then be changed. The two are stored separately, so they don't have to match.
- A deal activity shows in a contact's timeline by joining `activities.deal_id` → `deals.contact_id`. It isn't copied onto the contact.
- Every linking field is a database foreign key with an index. The delete rules are enforced in the backend, inside one transaction, not by database cascades, so the delete dialog's counts and the result always agree.

### organizations

| Field | Type | Rules |
| --- | --- | --- |
| name | text | Required, 1 to 200 characters |
| website | text | Optional; a URL, `https://` added if missing |
| industry | text | Optional, free text with suggestions from existing values |
| notes | text | Optional |
| deleted_at | timestamp | Set when the organization is deleted (a ghost) |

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

**Decision:** stage-change entries are activities, so they sit in the same timeline and recent-activity feed. They never have a follow-up.

**Decision:** a deal activity shows in its main contact's timeline by looking up the deal's current main contact when the timeline is read. If the deal's main contact changes, the deal's activities move to the new contact's timeline.

## 3. Business rules

### Stage changes

One backend function handles every stage change, whether it comes from a drag on the board, the edit form, or adding a deal straight into a column. In one transaction it:

1. Sets the probability to the new stage's usual probability and `probability_overridden` to false (DEAL-6). **Decision:** if the edit form changes both the stage and the probability in one save, the typed probability wins and is marked as overridden.
2. Records a `stage_change` activity: "Moved from Proposal to Negotiation". A deal added straight into a column records "Created in Qualified" (ACT-5).
3. Sets the close date to today when moving into Won or Lost (DEAL-7).
4. Sets the main contact's status to customer when moving into Won (DEAL-8).
5. Changes nothing else when moving out of Won or Lost (DEAL-9).

Dragging a card within its own column changes only its `position` and records nothing in the timeline. A dropped card gets a position halfway between its new neighbours'. **Decision:** when two neighbours get too close (less than 0.000001 apart), the column's positions are renumbered 1, 2, 3… in the same transaction.

### Deleting

Every delete opens a dialog with counts from `/api/delete-preview` (DEL-1):

- **Organization:** "Delete Northwind Traders? It will be hidden from Organizations. Its 4 contacts and 3 deals stay, and will show it as deleted." If it has open deals, the dialog adds: "Northwind Traders has 2 open deals worth $63,000. They'll stay in your pipeline." with two buttons, **Mark them as Lost** and **Keep them open** (DEL-7). Marking them Lost goes through the normal stage change (section 3, Stage changes), so each gets a timeline entry and today's close date, all in the same transaction as the delete. Sets `deleted_at`. Ghosts are left out of the Organizations table and the organization pickers in forms. Wherever a contact or deal shows one, the name appears struck through with "(deleted)".
- **Contact:** "Delete Jane Doe? Her 5 activities and follow-ups will be deleted too." If the contact is the main contact on any deal, the dialog says instead "Jane Doe is the main contact on 3 deals. Change their main contact first.", with links to those deals. The backend refuses it too, with `409`.
- **Deal:** "Delete Website redesign? Its 6 activities and follow-ups will be deleted too."
- **Activity:** "Delete this call?"

Deletes of contacts, deals and activities are permanent, and each happens in one database transaction.

### Changing a contact's organization

When the contact form is saved with a different organization, and the contact is the main contact on open deals whose organization is the old one, one question appears before saving (CON-3):

"Jane Doe is the main contact on 2 open deals with Acme Ltd: Website redo and Training. Move them to Globex too?" with **Move both deals** ("Move all 3 deals" for more) and **Keep them with Acme Ltd**, plus Cancel.

- The question is asked once for all of those deals together, never deal by deal.
- Only open deals whose organization is the contact's old one are included. Deals already with another organization (the consultant case), and won and lost deals, never move.
- Moving changes only `deals.organization_id`. Stage, probability, positions and timelines stay as they are.
- The contact change and any deal moves are saved in one transaction.
- If there are no such deals, the form saves without asking.

### Validation

The backend checks every field rule above and returns `422` with a message for each failing field. The frontend shows the message under the field. Nothing is saved when any field fails (DATA-5).

## 4. API

JSON over HTTP under `/api`. Money is sent as integer cents. Dates are `YYYY-MM-DD`.

| Method and path | Purpose |
| --- | --- |
| `GET /api/organizations?q=&sort=&order=&page=&page_size=` | Table list; ghosts left out |
| `POST /api/organizations` · `GET/PATCH/DELETE /api/organizations/{id}` | Create, read (with its contacts and deals), edit, delete (ghost). `DELETE …?open_deals=lost\|keep` says what happens to its open deals; it's required when there are any |
| `GET /api/contacts?q=&status=&sort=&order=&page=&page_size=` | Table list, filterable by status |
| `POST /api/contacts` · `GET/PATCH/DELETE /api/contacts/{id}` | Read includes organization, deals and timeline. A PATCH that changes the organization takes `move_open_deals: true\|false`, required when the contact has open deals with the old organization (`422` if missing) |
| `GET /api/deals?q=&stage=&sort=&order=&page=&page_size=` | Table list, with `is_late` on each row |
| `POST /api/deals` · `GET/PATCH/DELETE /api/deals/{id}` | Read includes organization, main contact and timeline |
| `POST /api/deals/{id}/move` | Body `{stage, before_id, after_id}`; changes stage and/or position in one call |
| `GET /api/pipeline` | All deals grouped by stage in position order, with totals per column and for the board |
| `POST /api/activities` · `PATCH/DELETE /api/activities/{id}` | Log, edit, delete; PATCH also marks a follow-up done |
| `GET /api/dashboard?months=3\|6\|12` | All dashboard figures in one response |
| `GET /api/delete-preview/{kind}/{id}` | The counts the delete dialog shows, including an organization's open deals and their total value |

List responses are `{items, total, page, page_size}`. **Decision:** page size 25, choosable as 10, 25 or 50. Search matches anywhere in the name fields, email, organization name and deal name, ignoring case.

## 5. Screens

### Layout

A left sidebar with the five sections and the Accountable name, and a content area on the light page background. Each screen has a heading and, where it applies, an "Add …" button on the right. Designed for widths from 1280 px; it should still work at 1024 px.

### Dashboard

- Period picker: 3, 6 or 12 months, starting at 12.
- Headline figures: open pipeline value, expected revenue, revenue won in the period, deals won in the period, late deals.
- **Line chart:** revenue won per month over the period.
- **Bar chart:** deals won per month over the period, with deals lost alongside if it reads well.
- **Funnel:** value that reached each stage, New to Won. A deal counts in every stage up to the furthest stage it reached, from its stage-change history. A deal dragged past stages, or added straight into a later column, is treated as having gone through the stages it skipped, so it counts in those too.
- **Pipeline visual:** open value per stage, with expected revenue.
- **Recent activity:** the 10 latest activities, including stage changes, each linked to its contact or deal.
- **Follow-ups:** follow-ups not done, overdue first then by date, with "Mark done" on each. Overdue ones are marked in Raspberry and say how many days overdue.

Months follow the close date of won deals, in the computer's local time.

### Organizations, Contacts, Deals

Each is a table built with a mature table library, with a search box, sortable headings, paging, an "Add" button that opens a form in a side panel, and edit and delete on each row. Clicking a row opens the record's page.

| Table | Columns |
| --- | --- |
| Organizations | Name, industry, website, contacts, open deals, open value |
| Contacts | Name, organization, job title, email, phone, status (with a filter: all, lead, qualified, customer) |
| Deals | Name, organization, main contact, stage, value, probability, close date. Late deals show a Raspberry "Late" badge and the close date in Raspberry. |

Record pages:

- **Organization:** details, its contacts, its deals.
- **Contact:** details, organization, deals they're the main contact on, and the timeline.
- **Deal:** details, organization, main contact, and the timeline.

The timeline is newest first and has a "Log activity" form (type, description, when, optional follow-up date). Each entry apart from stage changes can be edited or deleted, and a follow-up can be marked done from the timeline.

### Pipeline

- One column per stage, left to right.
- Each open column's header shows its count, its **total** (the sum of its deals' values) and its **expected** revenue with the stage's probability, for example "Total $290K · Expected $145K at 50%". Won and Lost show their count and total only.
- The board header shows the open value, expected revenue and late count, and one bar that splits the open value by stage. Each stage's name, value and share are written under the bar, so narrow stages stay readable. A line under it explains how expected revenue is worked out. Won and Lost aren't in the bar, because they aren't open.
- Each card shows the deal name, organization, value and close date. Late cards show a Raspberry "Late" badge.
- Drag and drop uses a mature library, for example dnd-kit, and also works from the keyboard. Totals update the moment a card is dropped.
- Each column has "Add deal", which opens the deal form at that stage.
- Columns scroll on their own, so long Won and Lost columns don't stretch the page. The board scrolls sideways if the window is narrow.

### Wireframes

Rough layouts to show what goes where on each screen. The final look comes from the brand and the chosen mockup. The figures are made up but add up (expected revenue is each stage's value × its probability).

**Dashboard** (DASH-1 to DASH-8)

```
+-----------------+--------------------------------------------------------------------------------------+
| Accountable     | Dashboard                                                 Period [ 3m | 6m | *12m* ] |
|                 |                                                                                      |
| > Dashboard     | +-------------+  +-------------+  +-------------+  +-------------+  +-------------+  |
|   Organizations | | Open value  |  | Expected    |  | Won (12m)   |  | Deals won   |  | Late deals  |  |
|   Contacts      | | $1.2M       |  | $371K       |  | $2.4M       |  | 18          |  | 4  (!)      |  |
|   Deals         | +-------------+  +-------------+  +-------------+  +-------------+  +-------------+  |
|   Pipeline      |                                                                                      |
|                 | +-- Revenue won per month (line) -------+  +-- Deals won and lost (bar) -----------+ |
|                 | |                                       |  |           #                           | |
|                 | |                        .--*           |  |     #     #  #      #                 | |
|                 | |           *--*    .--*                |  |   # # #   #  # #  # # #               | |
|                 | | *--*--*--*     *-*                    |  |   J F M A M J J A S O N D             | |
|                 | | J  F  M  A  M  J  J  A  S  O  N  D    |  |                                       | |
|                 | +---------------------------------------+  +---------------------------------------+ |
|                 |                                                                                      |
|                 | +-- Funnel: value reaching each stage --+  +-- Open pipeline ----------------------+ |
|                 | | New          ##############  $5.2M    |  | New          #####   $410K            | |
|                 | | Qualified    ###########     $4.3M    |  | Qualified    ####    $380K            | |
|                 | | Proposal     #########       $3.4M    |  | Proposal     #####   $290K            | |
|                 | | Negotiation  #######         $2.9M    |  | Negotiation  ###     $120K            | |
|                 | | Won          ######          $2.4M    |  | Expected revenue     $371K            | |
|                 | +---------------------------------------+  +---------------------------------------+ |
|                 |                                                                                      |
|                 | +-- Follow-ups -------------------------+  +-- Recent activity --------------------+ |
|                 | | (!) Call Jane Doe    3 days overdue   |  | Website redo: moved Proposal to       | |
|                 | |     [Mark done]                       |  |   Negotiation               2h ago    | |
|                 | | Send quote to Acme  due Tue           |  | Call with Jane Doe          5h ago    | |
|                 | |     [Mark done]                       |  | Audit: moved Negotiation to Won       | |
|                 | +---------------------------------------+  +---------------------------------------+ |
|                 | All amounts in US dollars                                                            |
+-----------------+--------------------------------------------------------------------------------------+
```

**A table: Deals** (TBL, DEAL-1, DEAL-2, ORG-3). Organizations and Contacts work the same way; Contacts adds a status filter beside the search box.

```
+-----------------+----------------------------------------------------------------------------------------------------------+
| Accountable     | Deals                                                                                     [ + Add deal ] |
|                 |                                                                                                          |
|   Dashboard     | [ Search deals...                    ]                                                                   |
|   Organizations |                                                                                                          |
|   Contacts      | Name ^        Organization          Contact    Stage        Value    Prob  Close                         |
| > Deals         | -------------------------------------------------------------------------------------------------------- |
|   Pipeline      | Website redo  Acme Ltd              Jane Doe   Proposal     $12,500    50%  Dec 30       [Edit] [Delete] |
|                 | CRM rollout   Initech               Bo Li      Negotiation  $48,000    75%  Dec 02 LATE  [Edit] [Delete] |
|                 | Audit         Globex                Ann Wu     Won           $9,000   100%  Nov 14       [Edit] [Delete] |
|                 | Ops tool      Northwind (deleted)   Sam Fox    Lost         $15,000     0%  Sep 22       [Edit] [Delete] |
|                 | ...                                                                                                      |
|                 |                                                                                                          |
|                 | Rows per page [25 v]                              1-25 of 45                  [< Prev] [Next >]          |
+-----------------+----------------------------------------------------------------------------------------------------------+
```

"Northwind (deleted)" is a ghost organization, shown struck through. LATE is the Raspberry badge.

**A record page: Contact** (CON-2, ACT-1 to ACT-7). Organization and Deal pages work the same way.

```
+-----------------+--------------------------------------------------------------------------------------+
| Accountable     | < Contacts                                                                           |
|                 | Jane Doe   [Customer]                                              [Edit] [Delete]   |
|   Dashboard     |                                                                                      |
|   Organizations | +-- Details -------------------------+  +-- Timeline ------------------------------+ |
| > Contacts      | | Head of Ops at Acme Ltd            |  | [Log activity]                           | |
|   Deals         | | jane@example.com                   |  | Type [Call v]   When [Today   ]          | |
|   Pipeline      | | +1 555 0100                        |  | [ What happened...              ]        | |
|                 | +------------------------------------+  | Follow-up [Dec 23]        [Save]         | |
|                 |                                         | ------------------------------------     | |
|                 | +-- Deals ---------------------------+  | Call - today 10:12   [Edit] [Del]        | |
|                 | | Website redo   Proposal   $12,500  |  |   Agreed scope. Follow-up Dec 23         | |
|                 | | Audit          Won         $9,000  |  |   [Mark done]                            | |
|                 | +------------------------------------+  | Website redo: moved Qualified to         | |
|                 |                                         |   Proposal                 Dec 12        | |
|                 |                                         | Note - Dec 10        [Edit] [Del]        | |
|                 |                                         +------------------------------------------+ |
+-----------------+--------------------------------------------------------------------------------------+
```

**Pipeline** (PIPE-1 to PIPE-7). Column headers show the count, then total value / expected revenue.

```
+-----------------+----------------------------------------------------------------------------------------------------------------+
| Accountable     | Pipeline                                        Open value $1.2M      Expected revenue $371K                   |
|                 |                                                                                                                |
|   Dashboard     | New 6             Qualified 5       Proposal 4        Negotiation 3     Won 18            Lost 9               |
|   Organizations | $410K / $41K      $380K / $95K      $290K / $145K     $120K / $90K      $2.4M             $610K                |
|   Contacts      | [+ Add deal]      [+ Add deal]      [+ Add deal]      [+ Add deal]      [+ Add deal]      [+ Add deal]         |
|   Deals         | +--------------+  +--------------+  +--------------+  +--------------+  +--------------+  +--------------+     |
| > Pipeline      | | Audit pilot  |  | Data move    |  | Website redo |  | CRM rollout  |  | Audit        |  | Old CRM      |     |
|                 | | Globex       |  | Initech      |  | Acme Ltd     |  | Initech      |  | Globex       |  | Umbrella     |     |
|                 | | $8,000       |  | $60,000      |  | $12,500      |  | $48,000      |  | $9,000       |  | $22,000      |     |
|                 | | Jan 15       |  | Jan 30       |  | Dec 30       |  | Dec 02 LATE  |  | Nov 14       |  | Oct 03       |     |
|                 | +--------------+  +--------------+  +--------------+  +--------------+  +--------------+  +--------------+     |
|                 | +--------------+  +--------------+  +--------------+  +--------------+  +--------------+  +--------------+     |
|                 | | ...          |  | ...          |  | ...          |  | ...          |  | ...          |  | ...          |     |
|                 | |              |  |              |  |              |  |              |  |              |  |              |     |
|                 | |              |  |              |  |              |  |              |  |              |  |              |     |
|                 | |              |  |              |  |              |  |              |  |              |  |              |     |
|                 | +--------------+  +--------------+  +--------------+  +--------------+  +--------------+  +--------------+     |
|                 |                                                                                                                |
|                 | (each column scrolls on its own; the board scrolls sideways when narrow)                                       |
+-----------------+----------------------------------------------------------------------------------------------------------------+
```

**Add or edit form, in a side panel** (DEAL-4, DEAL-5, DATA-5)

```
+--------------------------------------------++-- Add deal ------------------------+
| Deals                                      ||                                    |
| ...table, dimmed...                        || Name          [                ]   |
|                                            || Main contact  [Jane Doe       v]   |
|                                            || Organization  [Acme Ltd       v]   |
|                                            ||   (filled in from the contact)     |
|                                            || Stage         [Proposal       v]   |
|                                            || Value (US$)   [         12,500 ]   |
|                                            || Probability   [ 50 %           ]   |
|                                            || Close date    [Dec 30          ]   |
|                                            ||                                    |
|                                            || [Cancel]           [ Save deal ]   |
+--------------------------------------------++------------------------------------+
```

**Delete dialogs** (DEL-1 to DEL-3)

```
+--------------------------------------------+    +--------------------------------------------+
| Delete Northwind Traders?                  |    | Jane Doe can't be deleted                  |
|                                            |    |                                            |
| It will be hidden from Organizations.      |    | Jane is the main contact on 2 deals.       |
| Its 4 contacts and 3 deals stay, and       |    | Change their main contact first:           |
| will show it as deleted.                   |    |   - Website redo                           |
|                                            |    |   - Audit                                  |
|                [Cancel]  [Delete]          |    |                              [Close]       |
+--------------------------------------------+    +--------------------------------------------+
```

## 6. Look and feel

From the brand skill. Light mode only.

### Chosen mockup

**Mockup 4** (`docs/mockups/mockup-4.html`, with `mockup-4-dashboard.png` and `mockup-4-pipeline.png`) is the look to build. It combines the parts Kaushik liked from mockups 2 and 3:

- **From mockup 3:** the top bar with tabs and search instead of a sidebar; the dashboard's opening sentence in Instrument Serif ("You have $1.2M in open deals…"); the strip of headline figures; the top-down sales funnel; the overall layout and the open, airy panels.
- **From mockup 2:** the "Open pipeline by stage" panel with one brand colour per stage; follow-ups beside the revenue chart, with overdue ones highlighted; recent activity in the row below; and the whole pipeline page, with its stage-coloured column headers, the bar showing open value by stage, and white cards on the page background.
- **New in mockup 4:** the top-down funnel spans the bottom of the dashboard in the stage colours, with each stage's value and its share of the stage before.

Reasons: mockup 1 used only shades of Sea Green and didn't use the range of colours the brand offers. Giving each stage the same colour everywhere (New Sea Green, Qualified Marigold, Proposal Coral, Negotiation Cerulean, Won dark Sea Green `#047857`, Lost grey `#8FA6AE`) makes the dashboard and the pipeline read as one system, while Raspberry stays kept for late and overdue (C4). Stage names always sit next to their colour, so colour is never the only way to tell stages apart.

Mockups 1 to 3 stay in `docs/mockups/` for reference.

### Type

Fonts are bundled with the app through `@fontsource` packages, not loaded from Google Fonts, because the app must work offline (C1).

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

Sea Green, Marigold and Coral are too light for small text on white. For text and thin lines on light backgrounds, use these darker versions, which pass WCAG AA on both white and the page background (UI-5):

| Brand colour | Text version | Contrast on white |
| --- | --- | --- |
| Sea Green `#06D6A0` | `#047857` | 5.5:1 |
| Marigold `#FFC145` | `#8A5A00` | 5.9:1 |
| Coral `#F78C6B` | `#B4472A` | 5.4:1 |
| Raspberry `#EF476F` | `#C2264A` | 5.7:1 |

Chart and stage colours follow the brand's order (Sea Green, Marigold, Coral, then Cerulean, then Raspberry):

- Single-series charts (revenue won, deals won): Sea Green.
- Two series together (won and lost): Sea Green and Coral.
- Pipeline stages, everywhere a stage appears (pipeline columns, the stage bar, the open pipeline panel, the funnel): New Sea Green, Qualified Marigold, Proposal Coral, Negotiation Cerulean, Won `#047857`, Lost `#8FA6AE`. Raspberry is kept for late and overdue only (C4).

### Avoid

No borders along one edge of a panel, no single rule across the top of the page, and gradients rarely if at all.

### Words

**Decision:** money shows as `$12,500` in tables and cards and `$1.2M` on chart axes and headline figures, with an "All amounts in US dollars" note on the dashboard (UI-4). Empty states say what to do: "No deals yet. Add one to get started."

## 7. Sample data

Built by the seed code each time, with dates counted from the day it's loaded (SEED-4):

- 12 organizations across at least 6 industries.
- 40 contacts: about half leads, a quarter qualified, a quarter customers.
- 45 deals across every stage: won and lost deals spread over the past 12 months, open deals closing over the next 4 months, and at least 4 late deals. Values from $2,000 to $250,000.
- Stage-change history for every deal that isn't New, so the funnel and timelines are filled.
- 80 activities across contacts and deals, with at least 3 follow-ups overdue, 3 due in the next week, and some done.
- One ghost organization, so the deleted state is visible.

Names, companies and emails are clearly made up, for example with `@example.com` addresses.

## 8. Tests

Each test names the requirement IDs it checks.

- **Backend (pytest):** every rule in DEAL, DEL, ACT and SEED; every endpoint's happy path and validation errors (DATA-5); dashboard figures checked against hand-worked numbers (DASH-9); the reset backup (RUN-5).
- **Frontend (Vitest):** money and date formatting (UI-4), board totals after a move (PIPE-6), form validation (DATA-5), the delete dialog wording (DEL-1).
- **End to end (Playwright, installed Chrome):**
  - Start on the dashboard (DASH-1).
  - Add, search, sort, page, edit and delete in each table (TBL).
  - Ghost an organization (DEL-2, ORG-3).
  - Try to delete a contact who is on a deal (DEL-3).
  - Filter contacts (CON-1).
  - Drag a card between and within columns, and check it after a reload (PIPE-2, PIPE-3).
  - Log an activity with a follow-up and mark it done from the dashboard (ACT-1, ACT-7).
  - Win a deal and check the contact becomes a customer and the dashboard changes (DEAL-8, DASH-9).
  - Every e2e test fails on any browser console error (QA-2).

After `npm test` passes, the builder does the hand-run pass in the browser (QA-3, B2).
