# Map: the product as a living system

A screen is a still frame of something that moves. The support ticket on it was opened by a customer, is changed by
agents, is pushed along by rules and by the clock, and shows up on other screens and in emails. Design the frame
alone and it looks right and behaves wrong: the "close" that hides a ticket but leaves the counter counting it, the
queue that jumps while an agent aims at a row, the trial that still says "active" a day after it ended.

## Contents
- When to enter
- 1. Objects and their lives
- 2. The ripple of every action
- 3. Who else changes things
- 4. Time and the world
- 5. The host platform
- 6. Continuity: coming back
- 7. Design in time, not in frames
- 8. One language across the product
- Output: the system card
- Verify: the ripple test and the world test

## When to enter

Any new flow; any screen that shows or changes something other screens, people or systems also see; a restructure;
a review of a flow; a complaint that sounds random ("sometimes it taps the wrong one", "the number is wrong
sometimes"). Skip it for a tweak and for a screen that owns nothing (a static page, a calculator).

## 1. Objects and their lives

Name the things the product is about (an order, a booking, an invoice, a ticket, a trip, a note) before any screen.
For each, write its life as states and moves, found in the code first (enums, status columns, API), asked only if
absent:

| Object | States | Moves, and who or what makes them |
|---|---|---|
| Support ticket | open, assigned, waiting on customer, solved, closed, reopened | customer opens; lead assigns; agent replies; customer's reply reopens; 7 days of silence closes; only a lead deletes |

Then the screens follow. Every screen that shows the object shows its current state, with the same word and the
same color; it offers only the moves allowed from that state, and explains a move that is not ("Solved tickets
reopen only when the customer replies"). A final state is named as final. A state no screen shows, or a move no
screen offers, is a hole: list it.

## 2. The ripple of every action

For each main action, write what else must change and what must not:

- counts and badges, lists and filters ("Open" loses it, "Solved" gains it);
- the same object on other screens, devices and roles (the agent's queue, the customer's portal, the manager's report);
- messages to people (a notification, an SMS, an email) and what they link to;
- totals, reports and history (an entry that says who did it and when);
- what must stay: a refunded payment is still in last month's report as refunded, not deleted.

Change the object in one shared place and let every view read it. A button that hides a row on one screen while the
rest still count the object is the commonest broken ripple.

## 3. Who else changes things

- **Other people, at the same time:** two staff open the same order. Decide who wins, how the loser learns it
  (the screen updates in place with a line saying what changed and who changed it), and when to show presence
  ("Anna is editing").
- **Other roles:** the same object looks different to a cashier, a cook and an owner; the moves differ too.
- **The system:** the server, a payment terminal, a printer, a car, an import. They are slow, fail and disagree.
  Show their state where the person acts, and say who to ask when it is stuck.

## 4. Time and the world

Pick the cases that apply and write what the person sees and can do in each:

- **Time:** a trial or a deadline changes state when it passes, not on the next reload; deadlines and countdowns; midnight and the
  shift boundary; time zones on both sides; "as of 14:05" on numbers that age.
- **Network and device:** the connection drops mid-action; the app is sent to the background, killed, or
  interrupted by a call; the battery is low; the device is shared.
- **Place and body:** walking, driving (a glance, not a read), gloves, sun on the screen, noise, one free hand.
- **The physical world:** the thing on the screen also exists outside it (a table, a parcel, a car). When they
  disagree, the world wins; give the person a way to say so ("Guest already left").

## 5. The host platform

The product lives among other apps: back goes where the person expects; a link or notification opens exactly that
object in its current state; share, copy and print carry the object, not a screenshot; the person's system
settings (text size, dark theme, reduced motion, language) are honored; rotation, split view and a second window do
not lose input.

## 6. Continuity: coming back

The person returns after a minute, a weekend, a month. Where they were is restored; drafts are kept; what happened
while they were away is summarized once ("3 of your tickets were reassigned"), not hidden in a feed. History answers
who changed what and when. Undo is for the last few seconds; history is for the rest.

## 7. Design in time, not in frames

- Every change has an entry, a change and an exit; draw the before and after, not only the after.
- Live data never moves a target someone is aiming at: freeze positions while the person is touching, hovering or
  scrolling, and offer "3 new" to pull the new rows in.
- Numbers update in place without shifting the layout; a big jump says why.
- A screen left open shows its age, then refreshes without losing the person's place.
- An optimistic action that fails rolls back visibly with the reason, at the place it happened.

## 8. One language across the product

The same meaning has the same color, icon, word and gesture everywhere, and one object looks the same in a list, a
detail, a notification and a report. Red that means "error" never means "sale". The grammar lives in the design
system ([design-system.md](../references/design-system.md), [interaction.md](../references/interaction.md)).

## Output: the system card

Short, tagged F/I/U/A like every finding ([interrogate.md](interrogate.md)): the objects table, the ripple list
for the main actions, the other actors, the world and time cases that apply, the holes found. It feeds Decide,
Design and Verify, and goes to the critic with the screens.

## Verify: the ripple test and the world test

- **Ripple:** do each main action on one screen, then look at every place on the ripple list, including another
  role's view and the messages sent. Also check what must not change.
- **World:** for each chosen case, put the product in it (offline, a second session changing the same object, the
  clock past the deadline, a return after the app was killed) and look.

Report what was checked and what could not be.
