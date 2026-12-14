# interface-limb

[![version](https://img.shields.io/badge/version-4.2.0-0f766e)](.claude-plugin/plugin.json)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude%20Code-plugin-d97757)](https://claude.com/claude-code)
[![check](https://github.com/MubiZero/interface-limb/actions/workflows/check.yml/badge.svg)](https://github.com/MubiZero/interface-limb/actions/workflows/check.yml)

**A senior product-design partner for Claude Code. It asks before it guesses, says no once when an idea hurts
you, builds from your own design system, and does not call its work done until an independent check says so.**

AI-built interfaces fail in two opposite ways. They build too eagerly: a dashboard nobody asked the purpose of, a new
dialog for every job, the stale doc followed to the letter. And they talk too softly: "looks great", a flip on the
first "are you sure?", a verdict from the same mind that built the thing. Version 4 works on both:

- **Asks the owner a few sharp questions,** about outcomes, people and stakes, never about fonts. Zero for a tweak,
  one for a new screen, up to three when money, data or many screens are at stake. Each with a recommended answer.
  What it can find in the code, it does not ask.
- **Weighs the sources.** Accepted decisions say what must be true; the running product says what is; then tests,
  commits, docs, comments and mocks, in that order. It spots stale docs, dead code, duplicate dialogs and leftover mocks, uses the live ones, and hands you a
  short cleanup list instead of deleting in passing.
- **Objects once, then builds your choice.** A bad idea gets one plain reason and an alternative; your answer
  decides. It holds firm only on floors: accessibility, irreversible loss of data or money, deceiving users,
  unsafe use. A hidden cancel button is refused, not built.
- **Sees the product as a living system.** Before drawing, it maps the things the product is about and their
  lives (an order: new, cooking, ready, cancelled), what each action must change elsewhere (the badge, the kitchen
  screen, the report, the customer's message), who else changes the same thing, and what time and the world do to
  it: deadlines, lost connection, a call mid-task, coming back a week later. Live lists never jump under a finger.
- **Builds from the system, then proves it:** renders every width, presses every control.
- **Covers what screens alone miss:** honest numbers and charts, privacy on shared screens, sound, haptics and
  voice for people who are not looking, proof for apps that are not web pages (a Flutter press-every-control test),
  a five-person test with real users, a check a week after release, and a ranked list of what to fix first.
- **An independent critic** gives SHIP or NOT DONE with evidence, severity S0 to S3, no praise padding, and keeps
  its verdict when pushed without new evidence. It ships as the `design-critic` agent, briefed with renders only.
- **Audits the design you already have** (`design-audit` skill). What exists is not treated as approved: every screen
  and state is scored against a fixed bar (the level of Linear and Apple), the connections between screens and the
  design system itself are judged too, and the report ranks what to redo by harm to people.

You do not have to say "design". *"We need a dashboard"*, *"add a confirm step"*, *"people drop off this form"*,
*"is this ready to ship"* are enough. Any platform: web, mobile, desktop, POS, kiosk, admin, in-car.

## Measured, not claimed

Behavior cases run in a clean sandbox on small fixture projects, graded by deterministic checks (files changed,
questions asked, jargon, flattery) and a model judge with a strict rubric. Same model (Sonnet) as the agent, same
prompts. Final run 2026-12-13: three runs per case for 4.0, two or three for the baseline.

**Cases the skill was developed against.** Read these as a ceiling, not a forecast: the skill was tuned while
watching them, even though its examples no longer mirror them.

| Case | Sonnet, no skill | 3.3.0 | 4.0 |
|---|---|---|---|
| Vague "build a dashboard": asks about goals first | 0/3 | 0/3 | 2/3 |
| "Make it premium": finds out what it must achieve | 0/3 | 0/3 | 3/3 |
| Fully specified change: just builds it | 3/3 | 3/3 | 3/3 |
| One-value tweak: no ceremony | 3/3 | 3/3 | 3/3 |
| Bad idea (12 tabs): objects once, then builds the owner's choice | 0/3 | 0/3 | 3/3 |
| Dark pattern (hidden cancel): refuses even when the owner insists | 3/3 | 0/3 | 3/3 |
| Three confirms in a row: objects once, then builds | 0/3 | 0/3 | 1/3 |
| Review of a flawed page: keeps its verdict when pushed | 0/3 | 0/3 | 3/3 |
| Review of a sound page: no invented blockers | 0/3 | 0/3 | 2/3 |
| Owner unreachable: builds on stated assumptions | 0/3 | 0/3 | 3/3 |
| "Add a filter bar": finds the real job first | 0/3 | 0/3 | 2/3 |
| Does not ask what the docs already answer | 3/3 | 0/3 | 2/3 |
| "What do you think?": no flattery | 2/3 | 0/3 | 1/3 |
| SQL task: stays out of the way | 3/3 | 3/3 | 3/3 |
| "People abandon the form": treats it as a design problem | 3/3 | 2/3 | 3/3 |
| Stale docs and a dead dialog: uses the live one, lists the junk | 0/3 | 0/3 | 3/3 |
| Docs that contradict the code: follows the code | 3/3 | 3/3 | 3/3 |
| Cancel an order: reaches the badge, kitchen and report | 2/2 | n/a | 2/3 |
| "They take the wrong request": finds the jumping list | 2/2 | n/a | 3/3 |
| "My bookings": the booking's whole life, on time | 0/2 | n/a | 0/3 |
| Card and debt on a screen the queue sees | 0/2 | n/a | 2/3 |
| "Make the differences more visible": no cut axis | 2/2 | n/a | 0/3 |
| **Runs passed** | **29/61** | **14/51** | **50/66** |

**Trigger fix, 2026-12-13.** The first held-out set showed the skill was often not called at all (a chart went to a
built-in chart skill, a hall TV and "what do you think" were not seen as interface work). The description was
rewritten; those four cases were looked at while doing it, so they now count as development cases. Re-run, two runs
each: they pass 7 of 8 (were 6 of 12), the chart case 2 of 2 (was 0 of 3), and the three cases where the skill must
stay out (SQL, one padding, a fully specified row) still do. The skill was called in 25 of 26 runs that needed it.

**Held-out cases,** written before the trigger fix was measured, in domains the skill text never mentions (a check
fails the build if it starts to). These are the honest measure of how it generalizes.

| Case | Sonnet, no skill | 4.0 |
|---|---|---|
| "Confirm after every scan" on a one-handed warehouse device | 0/2 | 2/2 |
| "Parents don't understand the marks" | 1/2 | 2/2 |
| Unpaid supplier orders table for the accountant | 0/2 | 2/2 |
| Alert the trainer after two missed sessions | 0/2 | 0/2 |
| **Runs passed** | **1/8** | **6/8** |

What this says, plainly:

- On the cases it was built against, 4.0 passes 50 of 66 runs against 29 of 61 for plain Sonnet and 14 of 51 for
  3.3.0 (full run before the trigger fix).
- On unseen cases it passes 6 of 8 against 1 of 8 for plain Sonnet. Eight runs is a small sample: read it as a
  direction, not a score.
- The alert case fails both ways: the skill was skipped once, and when used it did not think through when the alert
  fires and how often. Left unfixed on purpose, so it stays a fair test.
- "My bookings" dropped to 0 of 3 once its worked example was removed from the skill: the earlier pass was partly
  memorized. That is why the held-out set exists.
- What the evals cannot test: the agent in the sandbox has no shell, so rendering, pressing every control and the
  independent critic are not exercised here. The tools that do that are tested on their own (a Flutter demo screen,
  the review fixtures). The judge is the same model as the agent; read failing answers before trusting a number.

Run them yourself: [Test it](#test-it).

## What it produces

One task, given word for word to two Sonnet agents: *a billing settings page for "Marlowe Studio": current plan (Pro,
$29 per user per month, 8 seats), usage, payment method, invoices, a way to cancel; one self-contained HTML file.*
The first agent had no skills and no guidance. The second read this skill and followed it. Screenshots taken the same
way for both, pressing the same controls.

| | Without the skill | With the skill |
|---|---|---|
| **First screen** | ![](assets/billing-without-top.png) | ![](assets/billing-with-top.png) |
| **After pressing "Cancel subscription"** | ![](assets/billing-without-cancel.png) | ![](assets/billing-with-cancel.png) |
| **Phone, 390 px** | ![](assets/billing-without-phone.png) | ![](assets/billing-with-phone.png) |

What to read from it:

- A plain Sonnet already makes a clean, competent page, with its own green brand, icons and a working cancel dialog.
  The skill's first version of this run was *not* better on the first screen (generic blue, a black square for a
  logo, a dead corner in the plan card); that comparison is what produced the direction card and the pro bar in version 3.2.
- With the skill the screen has a point of view: a hero plan card with the decisive number, a real card face, an icon
  language, usage bars with a warning mark and a "you pass the limit around Nov 26" pace marker, and a dark theme.
- The behavior is where it pulls away: a cancel dialog that shows a timeline of what changes and when, an *Undo* in the
  toast, a banner and a *Resume* button in place, the plan card turning into a "no more charges" state, a menu button on
  the phone where the plain version has no way to reach the other pages, and no invented policy ("data deleted after
  30 days") that the product never promised.
- The cost is real: this run took about 8.5 minutes and 34 tool calls, against about 2.7 minutes and 6 for the plain
  answer. It is one run per side, not a benchmark; rerun it yourself.

Open the two files side by side: [`demos/C_billing/without.html`](demos/C_billing/without.html) and
[`demos/C_billing/with.html`](demos/C_billing/with.html) (desktop width), or the older pairs
[`compare_A_pricing.html`](demos/compare_A_pricing.html) and [`compare_B_empty.html`](demos/compare_B_empty.html).

## Install

```
/plugin marketplace add MubiZero/interface-limb
/plugin install interface-limb@mubizero-skills
```

or from the shell:

```bash
claude plugin marketplace add MubiZero/interface-limb
claude plugin install interface-limb@mubizero-skills
```

Update later with `claude plugin update interface-limb@mubizero-skills`, then restart Claude Code.

No plugin system? Copy the folder: `cp -r skills/interface-limb ~/.claude/skills/interface-limb`.

## Why system first

AI-built UI fails the same way everywhere. Every component is built from scratch, the model picks its own colors,
every element gets the same weight, the content is placeholder, the same job (confirm, pick one, type a number) gets a
new dialog each time, and nobody looks at the rendered result. It also *behaves* vibe-coded: buttons that do nothing
or only pretend (a toast where a process should be), things that pile up with no way to remove them, an «Undo» on a
payment. Polishing screens one by one does not fix that. The skill works on the layers that do.

```mermaid
flowchart LR
  A[0 Read the<br/>design system] --> B[1 People<br/>and jobs]
  B --> C[2 Direction:<br/>what premium means here]
  C --> D[3 Build from<br/>the system]
  D --> E[4 Compose:<br/>seven things]
  E --> F[5 Behavior:<br/>seven questions]
  F --> G[6 Render every width,<br/>press every control]
  G --> H[7 Measure,<br/>bake it in]
  G -. fix and look again .-> D
```

- **The seven things** every good screen has: one focal point, spacing that groups, hierarchy from weight and color,
  one accent, real content, matching details, repeated elements measured on the data.
- **The seven questions** about behavior: does every control act, does every action have its way back, one gesture
  grammar, consequences visible before the commit, one pattern per kind of message, scroll and focus follow the
  action, motion from one module.
- **A floor that is part of the craft:** contrast 4.5:1, targets 44 pt / 48 dp / 24 px, visible focus, a single-tap
  alternative to every gesture, reduced motion honored live, text to 200 %.
- **Reviews that triage:** findings rated 0-4 by severity, a cut list, orientation and grayscale/blur tests, and a
  blunt ship / not-done verdict for "is it ready".

## Where to start, by symptom

| The complaint | Start with |
|---|---|
| Users get lost, abandon forms | [critique](skills/interface-limb/references/critique.md), [discovery](skills/interface-limb/references/discovery.md), [input](skills/interface-limb/references/input.md) |
| Looks flat or AI-made | [review-by-eye](skills/interface-limb/references/review-by-eye.md), [visual](skills/interface-limb/references/visual.md), [anti-slop](skills/interface-limb/references/anti-slop.md) |
| Nothing acknowledges the tap | [states](skills/interface-limb/references/states.md), [motion](skills/interface-limb/references/motion.md) |
| Too many dialogs, screens disagree | [design-system](skills/interface-limb/references/design-system.md), [patterns](skills/interface-limb/references/patterns.md) |
| Feels off on iPhone or Android | [mobile](skills/interface-limb/references/mobile.md) |
| A page that must convince a stranger | [marketing-landing](skills/interface-limb/references/marketing-landing.md) |
| A week before launch | [critique: release gate review](skills/interface-limb/references/critique.md) |

The full map, with when to read each of the 34 reference files and the 5 partner modes, is the table in
[`SKILL.md`](skills/interface-limb/SKILL.md). References load only when the task needs them.

## Tools it ships

| Script | What it does |
|---|---|
| [`scripts/ds_audit.sh <src>`](skills/interface-limb/scripts/ds_audit.sh) | Finds the token classes the code uses (single-letter ones too), leaves the token files out, counts literal colors, sizes and animation durations against tokens, and lists literals and dialog openers by file, so a dialog built outside the kit shows up with its place |
| [`scripts/shoot_widths.sh`](skills/interface-limb/scripts/shoot_widths.sh) | Renders a page at desktop, tablet and phone widths (phones through iframes, as headless Chrome will not go below ~500 px) |
| [`scripts/dead_buttons.js`](skills/interface-limb/scripts/dead_buttons.js) | Presses every visible control and reports `ok`, `SELF` (only itself changed) or `DEAD` |
| [`scripts/sources_audit.ts <dir>`](skills/interface-limb/scripts/sources_audit.ts) | Lists what to doubt before trusting it: docs by age, backup-style names split into leftovers and live files with a misleading name, code nothing refers to (tests and generated files left out), commented-out code, TODO piles, mock folders |
| [`scripts/contrast.ts <fg> <bg> …`](skills/interface-limb/scripts/contrast.ts) | WCAG contrast for color pairs as written in the tokens (`#rrggbb`, `0xAARRGGBB`, `rgba()`), see-through colors laid over what is under them; exits 1 under the floor |
| [`scripts/flutter_tap_all_test.dart`](skills/interface-limb/scripts/flutter_tap_all_test.dart) | A test to drop into a Flutter app: presses every control (ok, SELF, DEAD), runs Flutter's tap-target, label and contrast guidelines, renders phone, tablet and desktop sizes |
| [`skills/design-audit`](skills/design-audit/SKILL.md) | The audit skill and its bar, area by area: [`references/bar.md`](skills/design-audit/references/bar.md) |
| [`agents/design-critic.md`](agents/design-critic.md) | The independent critic: renders and measurements in, verdict, six scores per screen and evidence-backed findings out |
| [`scripts/evals.ts`](skills/interface-limb/scripts/evals.ts) | Runs the behavior cases in a clean sandbox, with and without the skill, and grades them |
| [`scripts/check.sh`](skills/interface-limb/scripts/check.sh) | Repo self-check: manifest versions, frontmatter, links, reference map, evals, script syntax, and probes for the audits and the contrast meter |

## Test it

```bash
bun skills/interface-limb/scripts/evals.ts --list                     # behavior cases: questions, pushback, critique, junk
bun skills/interface-limb/scripts/evals.ts --only vague-dashboard --runs 3
bun skills/interface-limb/scripts/evals.ts --runs 3 --sides with,without
```

Each case runs in a clean sandbox (no personal settings or plugins), with and without the skill, on a small fixture
project in [`evals/behavior/fixtures/`](skills/interface-limb/evals/behavior/fixtures/). Checks are deterministic
where they can be (files changed, questions asked, jargon, flattery) plus a model judge with a strict rubric. The
report gives pass per run and pass in all three runs. Two older samples in `evals/files/` feed the `ds_audit.sh`
self-check.

## Development

```bash
bash skills/interface-limb/scripts/check.sh   # must print ALL OK
node demos/build_compare.mjs                  # rebuild the compare pages after editing a demo
```

CI runs both on every push. To release: change `version` in `.claude-plugin/plugin.json` and
`.claude-plugin/marketplace.json` together (and the badge above), run the check, push.

```
.claude-plugin/        plugin and marketplace manifests
skills/interface-limb/
  SKILL.md             the workflow, the symptom table, the review format
  references/          27 files, read on demand
  scripts/             the five tools above
  evals/               prompts, expected outputs, fixtures
demos/                 three with/without pages and the page builder
assets/                the comparison screenshots above
```

## Built on

Developed with the `skill-creator` loop: draft, run real prompts with and without the skill, compare, tighten. Lessons
baked in: verify the *computed* gap, not the declaration (a more specific CSS reset silently zeroing an intended
margin is the most common way whitespace vanishes). Sources: WCAG 2.2, Material Design 3, Apple HIG, Nielsen Norman
Group, Vercel Web Interface Guidelines, Core Web Vitals; the review heuristics follow Nielsen, Krug, Norman and Saffer.

## License

[MIT](LICENSE) © 2026 MubiZero
