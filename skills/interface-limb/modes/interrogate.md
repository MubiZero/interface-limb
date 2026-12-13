# Interrogate: find out what is true before designing

The owner knows the business, the people and what hurts. They do not know layouts, patterns or what good UI is, and
their time is the scarcest thing in the project. So discovery is mostly silent reading, a very small number of sharp
questions, stated assumptions, and a rough artifact that carries the next question.

## Contents
- When to enter
- 1. Read first, ask never what you can find
- 2. Sort every unknown into three kinds
- 3. The question budget
- 4. The five-test filter
- 5. How to ask
- 6. Questions that work, by situation
- 7. Assumptions: the default output
- 8. Appetite, no-gos, kill criteria
- 9. When to stop asking
- 10. Close the loop

## When to enter

A vague request ("we need a dashboard", "make it premium"), a new product, a restructure, a complaint from users, a
ship decision, anything where a wrong guess costs a round of rework. A tweak or a fully specified request skips this
mode: asking there wastes the owner's time and is a failure, not caution.

## 1. Read first, ask never what you can find

Before any question, study what exists and tag every line of what you learn: **F** found, **I** inferred,
**U** unknown, **A** assumed.

- Product docs, the decision log and register of accepted decisions, the backlog, recent commits (what the team is
  busy with, what was recently reversed).
- The design system: tokens, shared components, patterns ([design-system.md](../references/design-system.md)).
- The screens themselves, rendered at real sizes; which states exist and which are missing.
- Roles and permissions in code: this answers "who are the people" better than asking.
- Feedback in the repo: issues, support notes, store reviews, analytics events, error logs. These are past stories,
  the best raw material.
- Constraints visible in code: platform, device, input, languages, offline, performance budgets.

**Nothing to read** (a new product, only a screenshot, a design-tool link or a description): read what there is (the
screenshot's states and words, the products the owner names as references), say that less is known, and spend the
question budget on the job and the people. A screenshot shows one state: ask for or assume the others.

Docs, comments and mocks lie more often than code. Weigh every source before you believe it
([analyze.md](analyze.md) "Sources of truth").

## 2. Sort every unknown into three kinds

1. **Findable** (what the screen does, who the roles are, which components exist): go find it. Never ask.
2. **Stakes and taste** (what matters most, what must never break, how much effort this deserves, what "premium"
   means to them): ask the owner, once, as a choice.
3. **Design judgment** (which layout, which pattern, which control): never ask the owner to decide it from scratch.
   Propose, show a rough version, let them react. Asking a non-designer to design is handing them your job.

## 3. The question budget

Scale by stakes, ambiguity and reversibility (a default; a team may set its own):

| Situation | Questions before the first visible result |
|---|---|
| Small and reversible (one screen inside an existing pattern, a restyle toward a named target) | 0: state assumptions, build, show |
| Medium (new screen, new flow inside the product's patterns; a quality word with no goal: "premium", "modern") | 1, plus stated assumptions. For a quality word the question is what it must achieve and a real reference; if you build anyway, the first assumption says what the word means here and how to overturn it |
| High: money, safety, data deletion, legal, many screens, brand-defining, a ship decision | up to 3, in one message |

Never more than 3 in a round and never a second round unless an answer opened a material gap. Asking more does not
help: in clarification studies, task success plateaus while the share of questions the person can answer falls as
the count grows.

## 4. The five-test filter

A question survives only if all five are yes; otherwise turn it into a stated assumption or a rough artifact.

1. It cannot be found in the repo, docs or screens.
2. The answer changes the design. Write the fork before asking: "if A, then X; if B, then Y".
3. The owner can answer from their own experience in about 20 seconds.
4. Being wrong costs more than the owner's time to answer.
5. It is one decision, not two in one sentence.

Keep at most one question per goal (one decision the design depends on); of several, keep the highest-leverage one.

## 5. How to ask

- One line of context in the owner's terms: what gets decided and why it matters to people or money. No file,
  component, color code or technical names, even when you found them: "the stock page the README promises is
  missing", not its file name.
- Two or three options, each a plain outcome with one consequence ("Fast to ship, less distinctive"). Real
  alternatives, never one good option and two strawmen.
- One marked **recommended**, with its reason in a phrase. A senior designer does not hand a client a menu without
  a view.
- Always an exit: "you decide". Silence or "ok" accepts the recommendation.
- When the host has a structured question tool, use it, recommended option first. Otherwise ask in text and stop.
- Recommendations anchor people. Put the cost of the recommended option next to it, and make the alternative
  genuinely attractive, so the owner sees the trade.

## 6. Questions that work, by situation

Ask about the last real case, never for opinions about the future ("would you use", "do you like"). Use "walk me
through how it went", not a chain of "why".

- **The request is a solution** ("add a tab for X"): "What happens today when someone needs X?" The real problem is
  often smaller and cheaper (a team asked for complex permissions; the problem was accidental archiving, fixed by a
  warning in a day).
- **Vague quality word** ("premium", "clean", "modern"): "Name one product or place that gave you that feeling. What
  did you notice first?" and "What would make it feel cheap?" Translate the answers into three testable traits.
- **Redesign:** "What happened that made you want to change it now?" and "What must not change, even if it looks
  old?"
- **Complaint from users:** "What exactly did they say, word for word, and how many people hit it?" One anecdote on
  an old device is not a redesign.
- **New product:** "Write the one sentence a user tells a friend the day it ships." Everything outside the sentence
  is a candidate no-go.
- **Ship decision:** "If we ship tomorrow and it is wrong, what do we do then?"
- **Taste:** "One product you love for this and one you hate, and what about them?" The owner's references outrank
  anything the agent finds.

## 7. Assumptions: the default output

Questions are the exception; stated assumptions are the rule. Write each so it can be overturned in one word:

> Assumed: the people using this are in a hurry with one hand free, so one main action per screen. Evidence: kiosk
> flow in the code. Say if wrong.

Phrase them as "must be true for this to work". Sort by importance and evidence; the top three go to the owner as
questions or get a cheap test (a variant, a rough mock, a render at real size); the rest are listed once, short.
Hidden assumptions live behind vague quality words, solution-shaped requests, "users" and "everyone", references
without an aspect ("like Stripe"), and "better" without a baseline.

## 8. Appetite, no-gos, kill criteria

These are working notes, not questions: they cost no owner time unless they spend one of the budgeted questions.
- **Appetite** before design: "quick polish (no structure change)", "a proper pass (structure kept)", or "rethink
  (new structure, your sign-off at each step)". Recommend the smallest that fits; it is an assumption unless it is
  one of your budgeted questions. The budget shapes the design: cut
  scope, never stretch time.
- **No-gos:** two to four things deliberately not touched. New wishes the owner adds mid-way go to a "later" list
  with a note, not silently into scope.
- **Kill criteria,** written before building: stop and tell the owner if the fix needs a change nobody approved (new
  data, backend, a new component family), collides with an accepted decision, does not improve the problem story in
  the first render, or fails at real size (text does not fit, targets too small).
- **Premortem,** private and short: "a month later the owner hates this; why?" Keep the three checkable reasons and
  turn them into checks or no-gos.

## 9. When to stop asking

Stop when the remaining unknowns are cheap to be wrong about, unanswerable by the owner, or testable by building;
when the owner said "you decide" or answers get shorter; when the budget is spent; when a rough artifact would carry
the next question better than words. Reopen when an assumption proves false, a no-go gets touched, or the first
render contradicts the success sign.

**Nobody can answer** (a background run, the owner away): proceed on stated assumptions, choose the options that
are easiest to reverse, and put the assumptions at the top of the result. They are the answers to the questions
you would have asked: who the people are, what the screen must achieve and how success shows, what is out. Gaps in
your own build (placeholder text, nothing saved yet) are "Not checked", not assumptions. End with how to overturn
them: "Reply with a number to change one".

## 10. Close the loop

Return in three lines: what was decided and why in people terms, the top three assumptions, what the owner can
overturn with one word. Keep the brief (job, people and situation, success sign, constraints, assumptions) where the
next session will find it, so nobody asks twice.
