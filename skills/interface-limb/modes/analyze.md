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
- 9. Analyzing a whole project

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

**When the team has a designer,** their design files and system are the accepted direction: build inside them,
flag conflicts to them with evidence, and never restyle on your own taste.

## 2. Sources of truth and how much to trust each

Every fact has a source, and sources rot at different speeds. Two questions, two orders. **What is the product
like today?** The running product answers. **What should it be?** Accepted decisions answer, then the running
product. Neither says whether it is **good**: existing is not approved, and the quality of the current design is
judged against the bar by the `design-audit` skill, not inferred from the fact that it ships. When they disagree, that is a finding to report, not a guess to make. From most to least trustworthy:

1. **The register of accepted decisions** and a dated decision log, when the project keeps one: they say what must
   be true, and win over the code when the code drifted from them.
2. **What runs:** the rendered product and the code reachable from its entry points (routes, navigation, main()).
3. **Tests** that pass, and the design system's own token and component files that live screens import.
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
  says otherwise. Say which source you trusted and why in one line ("Following the green tokens from March that
  every live page imports; the wiki's orange and the old style guide are out of date").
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
| Backup copies | `*_old`, `*_copy`, `*.bak`, `v1..vN`, `new_*`, `legacy/` | which one is real? A versioned name the app still links or imports is the live one: report the name, never call that file a leftover |
| Two systems | two token files, two component kits, two icon sets | every new screen picks one at random |

## 4. Finding it

Run `scripts/sources_audit.ts <src-dir>` (bun; heuristic, read its blind spots) for a first map: docs with their age,
files no other file mentions (tests and generated files left out), backup-style names split into leftovers and live
files with a misleading name, commented-out code, TODO and FIXME counts, mock and demo folders. `scripts/ds_audit.sh`
adds the design level: literal values outside the token files, and which files open dialogs and sheets themselves.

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
  - old/ConfirmBox.vue: second confirm dialog, no imports found, last touched two years ago. Suggest: delete.
  - wiki "primary orange": contradicts the theme file (green, March). Suggest: update the wiki.
  - design/v2-explorations/: abandoned direction, not linked anywhere. Suggest: archive.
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

> You asked for an export button. From the tickets, accountants export only to find last month's tax total. Showing
> that total on the page saves them the spreadsheet and is less work to build. I recommend the total; the export
> can follow if people still need it. Build the total?

## 9. Analyzing a whole project

"Analyze the project" or "audit the UI" asks for a project card, not a screen card. Every line is measured or
marked "not checked"; that is the whole difference between an analysis and an impression.

1. **Surfaces and people:** each app or screen family, who uses it, on what device, with what attention. From the
   code and docs, not guessed.
2. **Both audits on every UI directory, every output read.** An audit run and not read looks like a check and is not
   one. When it says "none found" for tokens the code plainly uses, pass the names and run it again.
3. **The project's own rules as the yardstick.** Read where it says dialogs, colors and buttons live; each file the
   audit shows opening surfaces outside that place is a finding with its location, until opened and found deliberate.
4. **Absence needs its proof.** "No duplicate dialogs", "all text passes", "nothing dead" are claims: give the
   search or count that shows it, or write "not checked".
5. **Numbers, not glances:** `scripts/contrast.ts` on the real token pairs (body, secondary, text on the accent and
   on warnings, every theme); target sizes from the tokens; snapshot tests run, not only their pictures viewed.
6. **Date the pictures.** A stored snapshot shows the day it was made: give its date or render fresh.
7. **Accepted but unverified** (on the real device, with real data) outranks any new finding.
8. **Result:** surfaces and people; system health in measured numbers; accepted but unverified; top three risks,
   each with its cheapest test; findings ranked by harm to people, each with where to see it; cleanup list; not
   checked; "self-reviewed" unless an independent critic read it. Save it where the owner finds it next week, not
   only in a temp folder; the reply stays three plain lines.
