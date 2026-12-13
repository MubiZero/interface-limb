# Privacy on screen: who else can see, and what each person may see

A screen is seen by more than its user: a queue behind the cashier, a colleague at the next desk, a projector in a
meeting, a passenger, a lock screen on a table, a shared tablet. And inside the product, roles see different things.
Design both.

## Contents
- Who can see the screen
- What to hide, and how
- Notifications and the lock screen
- Roles and permissions
- Asking for data and consent
- Leaving: export, delete, sign out

## Who can see the screen

For each screen, from the discovery notes ([discovery.md](discovery.md)), ask: whose eyes besides the user's?
A customer-facing display, a shared device, a big screen, a screen in a public place or in a car with passengers
changes what may appear on it. Put the answer in the system card ([system.md](../modes/system.md)).

## What to hide, and how

- **Mask by default** what a bystander must not read: full card and account numbers (last four only), balances and
  salaries on shared or public screens, health and personal notes, one-time codes, passwords.
- **Reveal on purpose and briefly:** an eye button or press-and-hold, re-hidden on leaving the screen.
- **Customer-facing displays** show the customer's own order and total, never other customers or staff notes.
- **Screenshots and the app switcher:** sensitive screens (banking, health) hide their content in the app
  switcher preview; on Android, `FLAG_SECURE` where a screenshot would leak.
- **Search, autocomplete and recent lists** do not surface another person's data on a shared device.

## Notifications and the lock screen

Content on a locked phone is public. Say that something happened, not the private detail ("New message from your
doctor", not the diagnosis; "Payment received", amount only if the person opted in). Every notification opens the
object it is about, after sign-in if needed ([states.md](states.md)).

## Roles and permissions

- Each role sees only what it needs; hide what a role cannot use, but when it would expect to see it, show it
  disabled with who can grant it ("Only the owner can issue refunds").
- Who changed what, and when, is visible to the people responsible (history, [system.md](../modes/system.md)).
- On shared devices: quick switch between people (PIN), automatic lock after idle, and the next person never sees
  the previous one's work.

## Asking for data and consent

Ask only for what the job needs, at the moment it is needed, with the reason in one line. Optional fields say
"optional". Consent is a real choice: unticked by default, "No" as easy as "Yes", no confirmshaming, and changeable
later in settings. Deceptive consent is a floor ([decide.md](../modes/decide.md)).

## Leaving: export, delete, sign out

People can see what the product stores about them, take it with them, delete it, and sign out of other devices.
Deleting an account names what goes and what is kept by law, with a grace period where the product can offer one.
