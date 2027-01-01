# Can we score an intent and a plan?

**Follow-up study** · [Ten original GitHub document pairs](public-pairs.md) use the same core rubric plus separate simplicity and congruence ratings. The [scorecard](scorecard.html) opens on those originals.

**Score the promises a reader can verify.** A plan that produces files can pass its own tests while leaving the requested feature unreachable. That happens in the [IT Tools intent](it-tools/intent.md) and [plan](it-tools/plan.md). Its [spec](it-tools/spec.md) contains the missing navigation test. A reviewer who silently borrows that test would overrate the plan.

[Interactive scorecard](scorecard.html) · [Rubric and calibration cases](rubric.md) · [Public writing examples](sources.md)

## Ten cases

Each row covers one feature in a different open-source repository. The linked documents are my reconstructions. The grades assess **these drafts**, never the maintainers, their original documents or their software. The GitHub links lead to the source projects. Commit counts are a rough selection proxy for medium size (100–1,500 commits), not measurements of source volume.

| Project | Commits | Feature | Documents | Intent /8 | Plan /8 | Alignment /4 | Total /20 |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| [IntentMade](https://github.com/kbak/intentmade) | 152 | Approval tied to issue content | [Intent](intentmade/intent.md) · [Plan](intentmade/plan.md) · [Spec](intentmade/spec.md) | 8 | 8 | 4 | 20 |
| [Plant 3D Web](https://github.com/happyrust/plant3d-web) | 1,321 | Measurement point selection | [Intent](plant3d/intent.md) · [Plan](plant3d/plan.md) · [Spec](plant3d/spec.md) | 8 | 6 | 3 | 17 |
| [Lazydocker](https://github.com/jesseduffield/lazydocker) | 893 | Restart diagnosis | [Intent](lazydocker/intent.md) · [Plan](lazydocker/plan.md) · [Spec](lazydocker/spec.md) | 8 | 6 | 3 | 17 |
| [Timelinize](https://github.com/timelinize/timelinize) | 408 | Personal timeline import | [Intent](timelinize/intent.md) · [Plan](timelinize/plan.md) · [Spec](timelinize/spec.md) | 6 | 7 | 3 | 16 |
| [Gum](https://github.com/charmbracelet/gum) | 686 | Scriptable choice | [Intent](gum/intent.md) · [Plan](gum/plan.md) · [Spec](gum/spec.md) | 8 | 8 | 4 | 20 |
| [duf](https://github.com/muesli/duf) | 287 | Filtered disk reports | [Intent](duf/intent.md) · [Plan](duf/plan.md) · [Spec](duf/spec.md) | 8 | 6 | 3 | 17 |
| [al-folio](https://github.com/alshedivat/al-folio) | 1,140 | Publication lists from a bibliography | [Intent](al-folio/intent.md) · [Plan](al-folio/plan.md) · [Spec](al-folio/spec.md) | 8 | 6 | 4 | 18 |
| [Litestream](https://github.com/benbjohnson/litestream) | 864 | Bounded replication shutdown | [Intent](litestream/intent.md) · [Plan](litestream/plan.md) · [Spec](litestream/spec.md) | 8 | 8 | 4 | 20 |
| [draw.io Desktop](https://github.com/jgraph/drawio-desktop) | 1,341 | Offline desktop editing | [Intent](drawio/intent.md) · [Plan](drawio/plan.md) · [Spec](drawio/spec.md) | 8 | 8 | 3 | 19 |
| [IT Tools](https://github.com/CorentinTh/it-tools) | 618 | Adding a utility | [Intent](it-tools/intent.md) · [Plan](it-tools/plan.md) · [Spec](it-tools/spec.md) | 8 | 7 | 1 | 16 |

## What repeats across domains

- **A user-visible result anchors the intent.** Nine drafts give a pass/fail outcome. Timelinize says browsing should feel easy. A better test is whether someone can locate a photo and message from one day and identify both sources.
- **A constraint often carries the most important promise.** Gum must keep formatting out of captured output. Litestream must stop on time even during startup. Desktop editing must keep document contents out of update traffic. A happy-path demo can miss all three.
- **A plan needs checks at the same level as the promise.** Six pairs lack full proof coverage. Lazydocker tests a healthy restart while its reason for existing is an immediate exit. IT Tools tests an import while its user needs a working page.
- **A spec preserves distinctions that a short plan can lose.** An empty report differs from an invalid filter. Hiding a marker differs from preventing selection. A failed command differs from a successful command followed by a crash.
- **Short documents can score well.** Gum and Litestream both earn full marks under this rubric. One needs a shell harness, the other a controlled clock. Neither needs a particular heading or word count.

## Evidence and suggested revisions

The digits follow the [rubric](rubric.md) in order. Read each group separately. For example, 2220 gives full credit on the first three questions and zero on the fourth.

### IntentMade · 20/20

`2222 / 2222 / 22` — Manual approval stays tied to the reviewed body. The two checks and publisher call counts test both stale and unchanged approvals.

Keep the mid-build edit case when refactoring.

### Plant 3D Web · 17/20

`2222 / 2211 / 21` — Separate flags and saved source meet the core goal. Step 3 checks measurements but misses unchanged ordinary selection. The no-candidate message assumes all sources are off.

Test selection outside measurement mode and separate a missed hit from disabled sources.

### Lazydocker · 17/20

`2222 / 2211 / 21` — Container identity is clear, but the test only exercises a healthy restart. Command errors differ from a successful restart followed by an exit.

Simulate an immediate exit after success and assert the pane reports the final state.

### Timelinize · 16/20

`2220 / 2212 / 21` — The day view and provenance are concrete. “Easy to browse” gives no decision rule, and the check only confirms both items open.

Require the owner to locate two same-day records and identify their original sources. Check both labels.

### Gum · 20/20

`2222 / 2222 / 22` — The capture contract covers spaces, cancellation and follow-up execution. The harness checks status independently of visible styling.

Keep result bytes and exit status as separate assertions.

### duf · 17/20

`2222 / 2211 / 21` — Parity is observable. The plan tests one filter category and handles empty results but omits malformed patterns.

Define intersection across categories, then compare both renderers on combined filters and malformed patterns.

### al-folio · 18/20

`2222 / 2220 / 22` — The correction check proves the title changed exactly once. Failure behavior is explicitly deferred.

Block duplicate citation keys with both locations. Decide whether a missing URL should suppress just the link.

### Litestream · 20/20

`2222 / 2222 / 22` — A shared deadline, fake clock and exit checks cover the shutdown promise even during startup.

Retain the interrupted-startup case alongside normal termination.

### draw.io Desktop · 19/20

`2222 / 2222 / 21` — The disabled-update test is strong. The plan omits the enabled-update content check and leaves the scope of remote assets during editing implicit.

Exercise an enabled update with a unique document marker and assert no outbound payload contains it.

### IT Tools · 16/20

`2222 / 2212 / 10` — The duplicate guard and file check are specific and testable. The plan hands off category assignment, and no check reaches the promised user-visible page.

Specify the manual category step and open the generated tool from its listing.

## How much to trust this

One author wrote and graded all three documents in each case. I used the same format throughout, so recurring headings are an artifact of the exercise. Scores cluster between 16 and 20. These examples can expose specific scoring mistakes, but they cannot establish that a score predicts successful delivery. Before setting a pass threshold, collect independent human judgments on original documents and outcomes from actual builds.
