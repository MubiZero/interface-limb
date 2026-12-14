---
name: design-audit
description: >-
  Strict audit of a product's EXISTING design against a top-tier bar (the level of Linear, Apple, Stripe), on any
  platform. Load it when someone wants the current interface judged rather than built: "audit the design", "is our
  design any good", "why does it look cheap", "rate the app", "how far are we from Linear or Apple", "what is wrong
  with our screens", "criticize the UI", "honest review of the whole app", "what should we redo first". It treats
  nothing as good because it already exists: only what the owner explicitly accepted is protected, and even that gets
  a score. It judges rendered screens, every state of every element, how screens connect (one object looks and acts
  the same everywhere, an action shows up wherever it should), motion, words and the design system itself, through an
  independent critic that never sees the author's reasoning. Output: a score per screen, defects with how it should
  be, ranked by harm to people. Any language. Not for building a new screen (use interface-limb).
---

# Design audit

The running product tells you what the design **is**, never whether it is **good**. A design system, a component kit
and a page that ships are evidence of intent and history, not of quality. This skill judges the existing interface
against a fixed bar, the way a senior designer from a top product team would on their first week: without the
team's habits, without "that's how we do it here", and without softening because the code is tidy.

## The stance (always)

- **Existing is not approved.** Protected is only what the owner explicitly accepted (an accepted-decisions file, a
  dated decision, the owner's words). Accepted things are still scored; changing them needs the owner's yes. The
  rest is fair game, the design system included.
- **Renders, not code.** Judge what a person sees and presses: screenshots or the running app, every state. Code
  explains a finding, it never replaces looking. No renders: say the audit is code-only and limited, and ask for or
  make them before scoring the look.
- **Blind first, then context.** Score the screens before reading the project's design docs and guidelines. Read them
  after, to separate "breaks its own rules" from "its rules are below the bar". Both are findings.
- **The bar is fixed, not relative.** "Better than before" or "fine for an internal tool" is not a score. The context
  changes which dimensions weigh most ([contexts](../interface-limb/references/contexts.md)), never the bar itself.
- **Hard on the work, exact about the evidence.** Every finding names where, what was observed, the criterion, who it
  hurts and how to re-check it. No praise section, no "what works"; a "Keep" list only for things a fix could break.
- **The author never grades.** The verdict comes from the independent critic (the `design-critic` agent of this
  plugin, or a fresh subagent briefed the same way); you collect evidence, brief it, verify its findings.

## The procedure

1. **Inventory.** List the surfaces (apps, screen families), who uses each, on what device, with what attention. Then
   the screens, and for each the state matrix: default, empty, loading, error, partial, offline, long content, one
   item and many, disabled with reason, both themes, every supported width, 200 % text. A state the product has but
   you could not render is "not checked"; a state the product lacks is a finding.
2. **Get the pictures.** Use the project's snapshot tests, a simulator, the browser or the device
   ([verify-native](../interface-limb/references/verify-native.md), `scripts/shoot_widths.sh` in interface-limb).
   Date every stored snapshot: an old picture shows the day it was made. Press the controls where you can
   (`scripts/dead_buttons.js`, `scripts/flutter_tap_all_test.dart`).
3. **Measure what can be measured** with interface-limb's tools: `scripts/contrast.ts` on the real token pairs,
   `scripts/ds_audit.sh` for literals and dialogs outside the kit, `scripts/sources_audit.ts` for stale and duplicate
   sources, target sizes from the tokens.
4. **Score each screen on the bar** ([bar.md](references/bar.md)): the six dimensions 0 to 4 (2 competent, 3 would
   ship, 4 portfolio), with the one or two places that cost the most points. Write what good looks like for this
   screen's job before looking.
5. **Judge the connections**, which single-screen reviews miss ([bar.md](references/bar.md) section "Coherence"):
   the same object named and drawn the same everywhere, each main action reaching every place it should (counts,
   lists, other roles' screens, messages), one pattern per job, one motion language, live data that never moves a
   target under a finger.
6. **Judge the system itself:** the scales (spacing, type ramp, radii, color roles), the components' state coverage,
   the gaps that force screens to improvise. A system that keeps every screen at 2 is the root finding.
7. **Brief the critic** with the pictures, the jobs in one sentence each, the measurements, the accepted list and the
   bar. Never the author's reasoning, the effort, "this is how we do it" or anyone's mood. Verify each finding it
   returns before reporting; drop what does not survive a second look.
8. **Report** (shape below), then hand the fixes to interface-limb, one area at a time with a mock for anything
   structural.

## Severity

S0 blocker (a core job fails, wrong or lost data, an accessibility failure on a core path, a dead control), S1 major
(real friction or error risk, a missing state, the system's own rule broken, unreadable in a stated condition), S2
minor (measurable polish with its cost), S3 taste (labeled, at most three, never gating). Details and the finding
format: [critique mode](../interface-limb/modes/critique.md) sections 4 and 5. A screen below 3 on any dimension is
"not at the bar" even with no S0 or S1.

## The report

```
Verdict        AT THE BAR | BELOW THE BAR, with the one sentence that matters most
Scores         per screen: identity, hierarchy, craft, behavior, content, everywhere (0-4)
System         the root causes: which scale, component or pattern keeps screens low
Findings       ranked by harm to people: S0, S1, S2, each with where, observed, criterion, impact, check, how it
               should be (a concrete reference: what a top product does here, from bar.md)
Accepted       things the owner accepted that score below the bar: the score and the cost, never changed unasked
Keep           only what a likely fix could break, with the reason
Checked        what ran: renders (with dates), presses, measurements
Not checked    real device, screen reader, sunlight, real data volume, motion feel ...
Order          what to redo first: the fix that lifts the most screens, then the worst job
```

Save the report inside the project where the owner will find it next week. The reply to the owner is three plain
lines: the verdict in their words, the one thing that hurts people most, what is needed from them.

## Where to read more

| Need | Read |
|---|---|
| The bar, area by area, with what top products do | [bar.md](references/bar.md) |
| How to look at a render, the seven things | [review-by-eye](../interface-limb/references/review-by-eye.md) |
| Finding format, verdict, holding a position under pushback | [critique mode](../interface-limb/modes/critique.md) |
| Three passes, heuristics, the pro bar table | [critique reference](../interface-limb/references/critique.md) |
| States, feedback, motion, words | [states](../interface-limb/references/states.md), [interaction](../interface-limb/references/interaction.md), [motion](../interface-limb/references/motion.md), [ux-writing](../interface-limb/references/ux-writing.md) |
| Why something reads as AI-made or cheap | [anti-slop](../interface-limb/references/anti-slop.md), [visual](../interface-limb/references/visual.md) |
