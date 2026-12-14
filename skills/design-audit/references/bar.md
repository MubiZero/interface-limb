# The bar: what a top-tier interface does, area by area

"At the level of Linear or Apple" is a set of observable habits, not a style to copy. Each area below gives what the
top looks like, the usual miss in an average product, and how to check it on a render. The detailed rules live in
interface-limb's references; this file is the yardstick. Match the habit, never the look: a Linear-like dark list in
a bakery's ordering app is a miss, not a win.

## Contents
- 1. First glance and hierarchy
- 2. Type
- 3. Color and surfaces
- 4. Space, alignment, details
- 5. Feedback and speed
- 6. States
- 7. Coherence: the product as one thing
- 8. Motion
- 9. Input, keyboard and touch
- 10. Words
- 11. The design system itself
- 12. Scoring

## 1. First glance and hierarchy

- **Top:** one thing reads first and it is the thing the person came for (the key number, the next action, the
  content). Hierarchy holds in grayscale and when blurred. Chrome recedes; content leads.
- **Miss:** everything at the same weight; a hero picture that pushes the job below the fold; three accent buttons;
  empty corners; decoration as the focal point.
- **Check:** grayscale and blur tests, squint test, "what do you do here?" answered in five seconds
  ([review-by-eye](../../interface-limb/references/review-by-eye.md)).

## 2. Type

- **Top:** one family tuned well; a short ramp of sizes used by role, not by screen; two or three weights; numbers
  that change are tabular and aligned; line length and leading fit the reading; nothing below the platform minimum.
- **Miss:** a new size per screen; bold used to fix hierarchy; numbers that jitter as they update; caps and letter
  spacing as decoration; truncation where wrapping was needed.
- **Check:** count distinct sizes and weights on the screen; look at a changing number; render 200 % text
  ([visual](../../interface-limb/references/visual.md)).

## 3. Color and surfaces

- **Top:** neutrals carry the screen; one accent marks action and selection; status colors mean status only and come
  with a word or icon; the dark theme is designed (elevation by lighter surfaces, softened whites), not inverted;
  depth is consistent and quiet.
- **Miss:** the accent on everything; warning orange used as brand; gradients and glows doing the work hierarchy
  should do; a dark theme that is the light one with swapped values; contrast under 4.5:1 on secondary text.
- **Check:** list where the accent appears and why; `scripts/contrast.ts` on body, secondary, text on accent and on
  status colors, every theme.

## 4. Space, alignment, details

- **Top:** one spacing scale that groups (close things belong together); one grid; icons optically aligned with text;
  one radius family where nested corners follow the outer one; one icon set at one stroke; hairlines the same weight
  everywhere; real content in the product's language.
- **Miss:** even spacing everywhere so nothing groups; near-identical grays and radii; mixed icon sets; inner corners
  rounder than outer; placeholder text and stock avatars in production.
- **Check:** overlay a grid on the render; compare three repeated elements side by side on real data.

## 5. Feedback and speed

- **Top:** every press answers within 100 ms where the finger is; reversible actions happen at once with an undo
  instead of a confirm; long work shows progress inside the control and lets the person leave; navigation feels
  instant because content is cached or shaped placeholders hold the layout; nothing jumps when data arrives.
- **Miss:** a tap with no visible response; "Are you sure?" on everything; a full-screen spinner; layout shifts; a
  toast standing in for a process the button promised.
- **Check:** press every control and watch the first frame; throttle the network; count confirms per job
  ([states](../../interface-limb/references/states.md), [interaction](../../interface-limb/references/interaction.md)).

## 6. States

- **Top:** every interactive element has default, hover, pressed, focus-visible, disabled with a reason, loading in
  place and error with a way out, built once in the component. Every screen has empty (with the one action that fills
  it), loading, error, partial, offline and long-content states that look designed, not forgotten. A thing with a
  status shows its whole life and who changed it.
- **Miss:** disabled buttons that never say why; an empty list that is just white; errors as raw messages; a status
  the code knows that the screen never draws.
- **Check:** the state matrix from the audit procedure, rendered; list the statuses in the code and find each on screen.

## 7. Coherence: the product as one thing

- **Top:** one object has one name, one look and one place everywhere (the same order card in the list, the detail,
  the notification); an action shows up at once wherever it should (the count, the other list, the other role's
  screen, the history); one pattern per job (one way to confirm, pick, edit, undo); one gesture grammar with a visible
  alternative; settings live in one home with one name.
- **Miss:** the same thing called two names; a second dialog for a job that already has one; a change that updates
  one screen while another shows the old value until reload; two words for one setting; the same word for two
  different things.
- **Check:** do each main action and look at every place it should reach; list the dialogs and pickers per job; search
  the strings for two names of one object ([system mode](../../interface-limb/modes/system.md)).

## 8. Motion

- **Top:** motion explains where things come from and go, starts from where the person acted, is short and can be
  interrupted; one set of durations and curves across the product; reduced motion honored; nothing animates just to
  decorate or to make the person wait.
- **Miss:** every screen with its own timing; slow entrances in front of the work; motion that blocks the next tap.
- **Check:** record a flow; tap during a transition; turn on reduced motion
  ([motion](../../interface-limb/references/motion.md)).

## 9. Input, keyboard and touch

- **Top:** targets at least 44 pt, 48 dp or 24 px; every gesture has a visible single-tap alternative; on desktop
  every action reachable by keyboard with visible focus, frequent actions with shortcuts shown where the action is,
  and a command search when the product has many actions; fields keep what was typed through errors.
- **Miss:** hover-only actions; tiny icon buttons; a form that clears on error; focus invisible.
- **Check:** use the product with the keyboard only, then with one thumb; submit a form with an error
  ([input](../../interface-limb/references/input.md), [accessibility](../../interface-limb/references/accessibility.md)).

## 10. Words

- **Top:** buttons name the result ("Cancel order", not "OK"); errors say what happened and what to do; one noun per
  thing; no internals, codes or jargon; short, calm, the product's language and the person's.
- **Miss:** "Are you sure?"; "Error 500"; three words for one thing; marketing tone inside a tool.
- **Check:** read every string on a screen aloud as the person would ([ux-writing](../../interface-limb/references/ux-writing.md)).

## 11. The design system itself

- **Top:** tokens for every value screens need, components with every state as variants, patterns for the common
  jobs, a guard that blocks new literals, one system across every app of the product.
- **Miss:** a scale with holes that screens fill with literals; components without states, so each screen invents
  them; two kits; a doc that promises what no test checks.
- **Check:** `scripts/ds_audit.sh` per app; read the component file for state variants; compare two apps of the
  same product side by side ([design-system](../../interface-limb/references/design-system.md)).

## 12. Scoring

Score each screen 0 to 4 on the six dimensions of the pro bar ([critique reference](../../interface-limb/references/critique.md)):
identity, hierarchy, craft, behavior, content, everywhere. 2 is competent, 3 is "a top team would ship it", 4 is
"they would show it". Areas 1 to 4 feed identity, hierarchy and craft; 5, 6, 8 and 9 feed behavior; 10 feeds
content; widths, themes and text size feed everywhere; 7 and 11 are scored once for the whole product. Name the one
or two places that cost each lost point, so the score can be argued with evidence and re-checked after a fix.
