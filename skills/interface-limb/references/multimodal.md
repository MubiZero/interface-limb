# Beyond the screen: sound, touch feedback, voice and the glance

Many people use an interface without looking at it: a cook with full hands, a courier walking, a nurse between
patients, a driver, a person with low vision, anyone whose phone is in a pocket. Design what they hear and feel, and
what they can take in at a glance.

## Contents
- When this matters
- Sound
- Haptics
- Voice
- The glance
- Never one channel only

## When this matters

From the discovery notes ([discovery.md](discovery.md)): are the person's eyes or hands busy, are they moving, is
it loud, is the device out of reach, do they use a screen reader? If yes to any, the job needs a non-visual path.

## Sound

- A small vocabulary, each sound with one meaning across the product: success, needs attention, error, incoming.
  Five sounds people learn beat twenty they ignore.
- Sound for events the person must not miss when not looking (a new order in a kitchen, a timer); silence for what
  they just did on screen.
- Respect the device's silent mode and the product's own mute; loud environments get a louder, distinct tone and a
  visual flash, quiet ones (a clinic at night) get a soft one.
- Repeating alerts stop when acknowledged, and say how to acknowledge them.

## Haptics

- Short and tied to a physical meaning: a selection tick when scrolling through values, a firm tap when something
  commits, a distinct pattern for an error. Use the platform's semantic types (iOS impact, selection and
  notification feedback; Android `HapticFeedbackConstants`) rather than raw vibration lengths.
- Never constant, never decorative; honor the system setting that turns them off.

## Voice

- Commands are short, forgiving of phrasing, and confirmed by reading back what will happen ("Calling Anna
  mobile") with a moment to cancel. Risky or final actions ask for an explicit yes.
- When speech is not understood, say what was heard and offer the two likeliest options, not "Sorry, I didn't get
  that" on a loop.
- Spoken output is short and front-loads the answer ("Arrives 14:20, 12 minutes"); details on request.
- Every voice action also has a touch path; voice is never the only way.

## The glance

A screen read in a glance (a wall display, a watch, a kitchen screen, a car) shows one thing per area, the most
important first, large, high contrast, readable at the real distance. Change is signaled by position and shape as
well as color. For drivers, keep any task to short glances: the NHTSA visual-manual guidelines use 2 seconds per
glance and 12 seconds in total as the limit for a task while driving; anything longer is locked or moved to voice
while moving.

## Never one channel only

Every important signal goes through at least two channels: sound with a visual, color with a word or shape,
haptic with a visible state. That serves the person who cannot hear, see or feel it right now, and it is also what
accessibility requires ([accessibility.md](accessibility.md)).
