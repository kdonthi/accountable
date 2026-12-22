# Status

The MVP in `docs/plan.md` is built: all seven phases. `npm test` passes (105 backend, 33 frontend and 28 end-to-end tests), and `npm run check:requirements` finds a test, or a check by hand, for every requirement in Part 1 of `docs/spec.md`.

The full pass by hand (QA-3) is done, on the Mac in the Claude desktop app's browser at 1024 × 768: every section and action, the awkward cases, and the console checked on each screen. Ready for Kaushik to try.

## One-time setup

1. Install **Node.js 24 or later** from [nodejs.org](https://nodejs.org) (the LTS download).
2. Install **uv**, which runs the Python backend and installs Python 3.12 for it:
   - Mac or Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
   - Windows (PowerShell): `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
3. Install **Google Chrome**, if it isn't already. Only the end-to-end tests need it.
4. In the project folder, install everything once:

   ```
   npm install
   uv sync
   ```

## Using Accountable

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Accountable. Open **http://localhost:5173**. The first time, it creates the database with the sample data. Press Ctrl+C to stop. |
| `npm run seed` | Replaces all data with fresh sample data. Asks first, and saves a backup to `data/backups/` before changing anything. `npm run seed -- --yes` skips the question. Stop `npm run dev` first. |
| `npm test` | Runs every test: backend, frontend, then end to end in Chrome. Uses its own database and ports (8001 and 5174), so your data is never touched. |
| `npm run check:requirements` | Checks every requirement in the spec has a test, or says why it's checked by hand. |

Your data lives in `data/accountable.db`, and backups in `data/backups/`. Neither is ever committed to git. If port 8000 or 5173 is busy, `npm run dev` stops and says which one.

## What's built

- **Phase 1, skeleton:** the three commands, workspaces, Playwright with installed Chrome.
- **Phase 2, data and rules:** four tables with foreign keys and checks; stage changes (probability, timeline entry, close date, customer status); pipeline positions with renumbering; deletes, including ghost organizations and the choice for their open deals; moving a contact's open deals; relative-date sample data with stage history; reset with backup.
- **Phase 3, API:** every endpoint in spec §4, with clear field messages (422), not found (404) and refusals (409).
- **Phase 4, frontend foundation:** brand tokens, bundled fonts, the top bar from mockup 4, shared components.
- **Phase 5, tables and records:** the three tables with search, sort and paging; forms in a side panel; delete dialogs; record pages with timelines.
- **Phase 6, pipeline:** the board from mockup 4 with drag and drop (mouse and keyboard); totals that change on drop; the card goes back if a move can't be saved.
- **Phase 7, dashboard:** the opening sentence, figures, line and bar charts, follow-ups, open pipeline by stage, recent activity and the top-down funnel; checked against mockup 4 by screenshot.

## Decisions made while building

- **Search box in the top bar:** mockup 4 has one, so it searches organizations, contacts and deals together and shows the results on one page.
- **Funnel covers all deals,** since the spec gives it no period; the period picker applies to the month-by-month charts.
- **Record ids are never reused** after a delete, so an old link can't open a different record.
- **No video of failed end-to-end tests:** recording needs an extra download (ffmpeg). Failures still save a trace and a screenshot in `test-results/`.
- **Pipeline stage bar:** each stage keeps a minimum width, so small stages stay readable.

## Bugs found and fixed while testing

- A delayed search could undo a sort or page-size change made just before it.
- After deleting a record from its own page, the page asked the server for it once more.
- Forms used the browser's own email check, which hid the app's clearer messages.
- Timeline dates from last year didn't show the year.

Found in the pass by hand, and fixed with a test each:

- With a very long organization name, a dialog button ran off the side of the dialog.
- Deleting an organization with one open deal said "They'll stay" and "Mark them as Lost"; it now speaks of one deal in the singular.
- The pipeline columns' scrollbars were thick on a Mac; they're thin now.

Found by Kaushik:

- Dragging a card into the Won column could turn the screen white ("Maximum update depth exceeded"). The board re-arranged the columns on every move during a drag, so a card could flip between two columns forever. Now a drag only highlights the column under the card, and the card moves when it's dropped. A test drags slowly over the Won column's header, cards and bottom edge.

## Review (docs/REVIEW.md)

Fixed, each with a test:

- **Security:** the backend now refuses requests addressed to any host name other than `localhost` or `127.0.0.1`, so a website can't read the data through DNS rebinding.
- **Bug:** a close date typed in the same save as Won or Lost is kept; otherwise it becomes today.
- **Bug:** deleting the last row on a table page goes back to the previous page, instead of saying there's nothing there.
- **Nit:** if the contact form can't check a contact's open deals, it says so and saves nothing.
- **Nit:** if a pipeline move fails, only that card goes back; moves that saved stay.
- **Nit:** the plan's file list matches what was built.

Left as they are, by Kaushik's choice: running `npm run seed` while `npm run dev` is running still needs `npm run dev` restarting afterwards (fine for the MVP); the Deals table stays sorted by close date.

## Ideas for later

- Delete an organization's contacts and deals as a group; restore a ghost organization (both in the intent's open questions).
- Database migrations before the first change to the tables, now that real data will build up.
