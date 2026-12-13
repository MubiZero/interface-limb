# What to fix first, across the whole product

A single screen gets a critique; a product gets a ranked list. Use this when the owner asks "what should we improve",
"audit the app", or when an analysis turns up more problems than one round can fix.

## Contents
- Inventory the jobs, not the screens
- Score each problem
- Sort into now, next, later
- Consistency debt
- The output

## Inventory the jobs, not the screens

List the jobs people come to do (from analytics, tickets, roles in the code, the owner), each with how often it
happens and who does it. Then walk each job and note where it breaks or drags, with the evidence: a step that fails,
a dead control, a missing state, a ticket count, a slow screen. A problem without an observation stays a question
([evidence.md](evidence.md)).

## Score each problem

| Factor | Ask |
|---|---|
| Reach | How many people hit it, how often (every order, once a month)? |
| Pain | Does it block the job, cost money or data, cause errors, or only slow and annoy? |
| Floor | Does it break accessibility, deceive, lose data or risk safety? Floors go first regardless of score. |
| Cost | Hours or weeks? A token or component fix that repairs many screens at once is cheap per screen. |
| Confidence | Seen in data or sessions, or guessed? |

Rank by (reach × pain × confidence) against cost, and say the reasoning in one line per item. Numbers are a guide
to argue about, not a formula to hide behind.

## Sort into now, next, later

- **Now:** floors, blockers on frequent jobs, and cheap fixes that repair many screens (a shared component, a token).
- **Next:** friction on frequent jobs; blockers on rare ones.
- **Later:** polish, rare jobs, taste. Say what will not be done and why: a "later" with no reason becomes noise.

Prefer one structural fix over ten patches: five screens with their own confirm dialogs are one missing shared
surface ([design-system.md](design-system.md)).

## Consistency debt

Run `scripts/ds_audit.sh` and `scripts/sources_audit.ts`: literal colors and sizes, one-off dialogs, duplicates,
stale docs. Group by cause (no token for X, two button components) and price each cause, not each occurrence.

## The output

For the owner, three lines: the one thing to fix first and why, what it costs, what is needed from them. The full
list, sorted into now, next and later with reach, pain, cost and evidence on each line, goes in a file.
