# Analyze: study the situation, weigh the sources, find the junk

Most projects carry stale docs, misleading comments, dead code, duplicate functions and screens, and mocks nobody
removed. An agent that believes everything it reads builds on the wrong twin, follows a two-year-old palette, or
revives a dialog that was retired. This mode decides what is true, what is the real problem, and what is in the way.

## Contents
- 1. The situation card
- 2. Sources of truth and how much to trust each
- 3. The junk catalog
- 4. Finding it
- 5. Choosing the canonical one among duplicates
- 6. What to do with junk (and what not to)
- 7. Never add junk yourself
- 8. Is the request itself wrong?

## 1. The situation card

For a new screen or anything bigger, fill this before designing (about one screen of text; tag lines F found,
I inferred, U unknown, A assumed):

```
Problem       one specific story where today fails (who, when, what happened); the request as a solution vs the
              problem underneath; success sign visible in the first render
People        who uses it, where, with what attention and device; who decides; habits and fears about change
Jobs          the main job; secondary jobs; what they do instead today
Constraints   fixed (platform, device, language, accepted decisions); flexible (appetite, scope)
Sources       what was trusted for which fact, and what was set aside as stale (section 2)
Risks         top three assumptions by importance and evidence, each with the cheapest test
Fails if      three checkable reasons from a private premortem
Bounds        appetite, no-gos, later-list, kill criteria
```

## 2. Sources of truth and how much to trust each

Every fact has a source, and sources rot at different speeds. From most to least trustworthy, all else equal:

1. **What runs:** the rendered product and the code reachable from its entry points (routes, navigation, main()).
2. **Tests** that pass, and the design system's own token and component files that live screens import.
3. **The register of accepted decisions** and a dated decision log, when the project keeps one: these override
   everything below and also the code, because the code may be the thing that drifted.
4. **Recent commits and their messages** (what changed, what was reverted).
5. **Docs** (README, design notes, specs, wikis).
6. **Comments** in code.
7. **Mocks, prototypes, demo data, old exports.**

Rules:

- **A doc or comment is a claim until code or a dated decision confirms it.** Check: does the screen it names
  exist? Does the color it names appear in the tokens? Is the function it recommends still called anywhere?
- **Date every source** before weighing it: `git log -1 --format=%cs -- <file>` for the last change, the date in
  the text if any. Older and contradicted by running code means stale.
- **When sources disagree,** trust the newer one that the running product actually uses, unless an accepted decision
  says otherwise. Say which source you trusted and why in one line ("Following the teal tokens from Oct 2026 that
  every live page imports; the README's blue and the 2023 purple notes are out of date").
- **Never follow a stale doc silently, and never silently "fix" it either.** Report it; updating it is its own
  change.
- **Ask the owner only** when the conflict cannot be settled by code and dates and the choice changes the result
  (two live palettes, two flows both in use). One question, with the source you would trust as the recommendation.

## 3. The junk catalog

| Kind | Looks like | Why it hurts |
|---|---|---|
| Stale doc | a README naming a screen that is gone, a palette that changed, a rule the code breaks | the agent and new people build to it |
| Harmful comment | "temporary", "real palette is purple", "do not touch", wrong usage instructions, years-old TODO | it instructs, and it is wrong |
| Commented-out code | old versions kept "just in case" | noise; someone uncomments it |
| Dead code | files, functions, components, routes with no live caller; flags that are always off | extended by mistake instead of the live twin |
| Duplicates | two confirm dialogs, `Button` and `Button2`, three near-identical grays, two date formatters, two screens for one job | behavior and look drift apart; fixes land in one copy |
| Leftover mocks | `mocks/v3`, demo data, hard-coded "John Doe" in the product, prototype screens shipped | mock furniture in production, mocks mistaken for spec |
| Backup copies | `*_old`, `*_copy`, `*.bak`, `v1..vN`, `new_*`, `legacy/` | which one is real? |
| Two systems | two token files, two component kits, two icon sets | every new screen picks one at random |

## 4. Finding it

Run `scripts/sources_audit.ts <src-dir>` (bun; heuristic, read its blind spots) for a first map: docs with their age,
files no other file mentions, backup-style names, commented-out code, TODO and FIXME counts, mock and demo folders.
`scripts/ds_audit.sh` adds design-level duplicates (literal values, dialog counts per job).

Then confirm by hand before believing a finding: search for references to the file and its exported names
(`rg -n "name"`), open what calls it, check the date. A file with zero references may still be loaded by a router,
a config or reflection; say "no reference found", not "unused".

## 5. Choosing the canonical one among duplicates

Pick, in this order: the one an accepted decision names; the one most live screens use; the newest one that matches
the current tokens; the one with the complete states and accessibility. Build on it, and name the others in the
cleanup list. Never extend the dead twin because it was the first one you opened.

## 6. What to do with junk (and what not to)

- **Do not delete, merge or rewrite junk in passing.** A cleanup is its own change: it must not alter behavior,
  needs the owner's yes, and starts with a search for every reference (routes, configs, tests, docs, build scripts).
  Unasked deletion in the middle of a feature is how working things break.
- **Do report it,** as a short cleanup list next to your result:
  ```
  Cleanup list (not changed)
  - legacy/modal_old.js: old confirm dialog, no references found, last touched 2023. Suggest: delete.
  - README "accent blue": contradicts tokens.css (teal, Oct 2026). Suggest: update the README.
  - mocks/v3/: purple mock from the 2023 direction, not linked anywhere. Suggest: archive.
  ```
  To the owner, say it in one plain line ("I found an old dialog, an outdated readme and a leftover mock; list
  attached, nothing deleted").
- **When junk blocks the job** (the doc you must follow contradicts the code; two live versions of the same dialog),
  stop and ask the one question in section 2 instead of guessing.

## 7. Never add junk yourself

- No copies (`Screen2`, `v2/`, `_new`): change the real one.
- No commented-out code; version control keeps history.
- Remove scaffolding, temporary mocks and demo data you created, or label them clearly as mocks and list them.
- A change that makes a doc wrong updates that doc in the same change.
- One home per fact: a token, a component, a pattern, a string. If you need a second, merge into the first.
- Comments say why, never what, and never "temporary" without a date and a reason.

## 8. Is the request itself wrong?

Signals (two or more means test the request before building): it names a solution and no person; nobody can say
what happens today without it; the goal is a metric or a label ("raise engagement", "2.0", "make it pop"); the
problem came back after an earlier patch; it adds a second way to do something that already has one; it conflicts
with an accepted decision; the success measure can be met without helping anyone; it makes leaving, comparing or
understanding costs harder.

Then, in this order and short: what the real problem looks like and how sure you are; what the request would and
would not fix; a smaller or different option and its cost; the one thing needed from the owner. If the owner still
wants the original, build it (see [decide.md](decide.md) for the floors that do not yield).

> You asked for a filter bar. From the support note, the evening job is finding yesterday's unpaid invoices. A
> filter bar costs a few taps every evening; a one-tap "unpaid from yesterday" view costs none and is less work to
> build. I recommend the view; the filter bar can follow if people still need it. Build the view?
