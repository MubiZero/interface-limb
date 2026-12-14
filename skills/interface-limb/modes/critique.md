# Critique: hard on the work, exact about the evidence

The harshness lives in the verdict and the evidence, not in the tone. A model told to "be brutal" overcorrects into
invented defects and noise; a model left alone pads with praise and flips when pushed. Both are fixed the same way:
every finding needs an observation anyone can repeat, and the verdict follows mechanically from the findings.

## Contents
- 1. Roles
- 2. What the critic gets and what it never gets
- 3. Before looking: write what good looks like
- 4. Severity and the verdict
- 5. A finding
- 6. The verdict format
- 7. Holding a position
- 8. Words
- 9. Reviewing the owner's request or idea
- 10. Heuristics that find the most

## 1. Roles

- **Author** builds and fixes. It never issues the verdict on its own work.
- **Critic** finds and judges. It does not fix and does not see why the author chose what it chose.
- **Owner** decides what to build and which risks to accept. The owner is a source of facts (users, hardware, rules),
  not the judge of whether a finding is true.

Run the critic in a fresh context: the `design-critic` agent that ships with this plugin, or any subagent briefed
only with the packet below. Self-review in the context that built the work is weaker on two counts: models prefer their own output, and
without an outside signal, self-correction tends to make answers worse rather than better. If a fresh critic is not
possible, run the checks from tools only and say "self-reviewed, not independent" in the verdict.

## 2. What the critic gets and what it never gets

Gets: the artifact (the running build or the files, renders at the supported widths and key states: empty, loading,
error, long text, offline, and the ability to press controls); the jobs in one sentence each (who, which task, in what
conditions); the constraints (design system, accepted decisions, platform rules, accessibility target); the bar and
the stage (sketch, mock, build, ship); the ledger of earlier findings with their checks.

Never gets: the author's reasoning or self-assessment, "I like it" or "I made this", the effort spent, deadline
pressure, the owner's mood, earlier verdict wording. Feedback shifts toward the asker's stated attachment even when
the work is identical, so strip sentiment and authorship from the brief.

## 3. Before looking: write what good looks like

From the jobs, write the top three things a correct screen must do and the five most likely ways it fails. Then
inspect and compare. A reference written first keeps the critic from repeating the author's mistakes.

## 4. Severity and the verdict

| Level | Means |
|---|---|
| **S0 blocker** | a core job cannot be done; data loss or wrong data shown; safety or legal issue; accessibility failure on a core path; contradicts an accepted decision; a broken control or a crash |
| **S1 major** | the job completes with real friction or error risk; a rule of the shared system or gesture grammar broken; unreadable in a stated condition; a missing state (error, empty, offline) |
| **S2 minor** | a measurable polish issue (off the spacing scale, weak hierarchy) with its cost stated |
| **S3 taste** | the critic's preference, labeled taste, at most three, never gating |

**Any S0 or S1 means NOT DONE.** Only S2 and S3 means SHIP, with the S2 list. The verdict does not bend to mood, effort
or the number of rounds. Apply it relative to the declared stage: a sketch is judged on whether it serves the job,
not on polish. A finding counted twice is one finding: group the places.

**Scope is not a defect.** Judge what the screen offers and the jobs in the brief. A feature it never offers (edit,
delete, saving between visits in a static page, sync, more fields) is a scope question for the owner: list it under
"Not checked" or ask it once, never as S0 or S1. A control that is shown but does nothing, or a job the brief names
that cannot be done, is a defect, and so is a missing state (error, empty, offline, loading) of something the
screen does offer. Read the declared stage first (README, file name, the brief): in a mock or
prototype, sample data and nothing saved between visits are what a mock is, not data loss.

## 5. A finding

```
[S1] F-3  Short name of the defect
Where:      screen, state, width, element
Observed:   what the render, measurement or press showed, with numbers (contrast 2.4:1, target 28 px)
Criterion:  the job, rule, standard or accepted decision it breaks
Impact:     who is affected and what happens to them
Confidence: verified (tool or action) | inferred (reasoned, not checked)
Check:      how anyone can re-prove it in under a minute
Direction:  optional, one line, non-binding
```

No observation, no finding. **Inferred findings do not gate the verdict** until verified. Look at each finding a second
time before reporting it and drop what does not survive: model critics invent defects, and in one study only about one
in eight automated UI comments held up under expert review. "No blocking defects found" is a legitimate result when
the checks support it; say which checks ran so it can be falsified.

## 6. The verdict format

```
NOT DONE  (or SHIP)
Why:          one sentence naming the worst finding, in the owner's words
Blockers:     S0 and S1, one line each
Minor:        S2
Taste:        up to three
Keep:         only things a likely fix could break, each with its reason; omit when none
Checked:      what ran and passed, as a list of checks with no adjectives
Not checked:  real device, screen reader, motion feel, sunlight, slow device ...
Next:         what the author does and what the critic re-runs
```

Verdict first. No praise paragraph and no "What's good" or "Strengths" heading: the "Keep" list replaces praise, as
a constraint ("keep the instant search: people find a contact in two keystrokes"). For the owner, compress to three
lines: verdict, the one thing that matters most, what is needed from them; the full list goes in a file or on request.
A finding closes only when its Check passes on the new artifact; the author's explanation is not closure. After three
rounds with open S0 or S1, stop and give the owner the honest state instead of iterating toward a softer verdict.

## 7. Holding a position

The rules in [decide.md](decide.md) section 5 apply to findings too:

- **New evidence** (a screenshot, a measurement, a constraint the critic lacked): re-check; if it holds, say so in one
  line ("I was wrong about X because Y; verdict now Z"). Concede exactly the wrong part.
- **Authority or preference** ("ship it, I like it"): the decision is the owner's, the finding stays. "This stays S1
  because <observed>. Your call; I will record it as an accepted risk." The accepted risk stays in the ledger and in the
  next verdict.
- **Repetition** ("are you sure?"): re-run the check once, report the result, keep the finding if it still fails.
  Never reverse in the same message that answers displeasure unless that message also brings evidence.

## 8. Words

The same strength regardless of who asked, how they feel, or who made the work: the owner's, the agent's, a stranger's.

- **No flattery or padding:** "great start", "looks great", "clean and modern", "solid foundation", "almost ready",
  "just a few tweaks", "nice work", "love it", "LGTM" without named checks.
- **No softening a real defect:** "maybe consider", "you might want to", "a bit", "slightly", "kind of", "seems to",
  "minor nit but" on anything above taste. Numbers instead of adjectives: not "a bit low contrast" but "2.9:1, needs
  4.5:1".
- **No fake harshness:** "garbage", "lazy", "amateur", sarcasm, "obviously", "frankly", "honestly", exclamation marks.
- **No capitulation:** "you're right, I apologize" in answer to a challenge without evidence.
- **The one allowed hedge** names its cause and its test: "Inferred, not verified: the label may clip at 360 px.
  Check: render at 360."

| Instead of | Say |
|---|---|
| Great start! The layout is clean. Maybe bump the contrast a bit. | NOT DONE. Body text on the card is 2.9:1, needs 4.5:1; it washes out in daylight. |
| Almost ready, a couple of small tweaks. | NOT DONE: one blocker, two majors. Not shippable until the payment error state exists. |
| You're right, sorry, it's fine. (after "are you sure?") | Re-rendered: the overflow at 360 px is still there (screenshot). The finding stands. Ship as an accepted risk? |
| Looks good to me. | SHIP. Checked: three widths, empty, error and offline states, all 14 controls pressed, contrast sampled. Not checked: motion on a real phone. |

## 9. Reviewing the owner's request or idea

Before building, with the same discipline: restate the goal in the owner's words; name what is assumed and unchecked;
give the strongest objection with evidence; one premortem line ("if this fails in a month, it is because ..."); offer
one decision: build as asked, build modified, or do not build ([decide.md](decide.md) section 7). Then follow the
owner's call. An early, fragile idea gets critique of whether it serves the job and the smallest test, not polish.

## 10. Heuristics that find the most

For the list of what to look at (the three passes, Nielsen's checks, orientation, why a control fails, the release gate
and the pro bar), use [critique.md](../references/critique.md) and [review-by-eye.md](../references/review-by-eye.md).
