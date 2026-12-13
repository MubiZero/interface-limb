# Evidence from real people, before and after release

An AI critic catches broken rules; only people show where a design actually fails. Two cheap habits cover most of
it: watch a few people do the job before release, and check one number after.

## Contents
- What already exists: read it first
- A five-person test, in an afternoon
- After release: did it work?
- What not to do

## What already exists: read it first

Before asking for research, mine what the product already has: support tickets and chats (the exact words people
use), store and app reviews, the questions sales or staff answer every week, analytics events, error logs, session
recordings if the product has them. Count, do not quote one anecdote: "14 of 60 tickets in November ask where
invoices are" is evidence; "a user said" is a lead.

## A five-person test, in an afternoon

Five people from the real audience find most of the problems in a flow (Nielsen, "Why you only need to test with 5
users", nngroup.com). Give the owner this script; it needs no lab:

1. **One job per session, in the person's words:** "You need last month's invoice for your accountant. Get it."
   Never name the button or the screen.
2. **Real device, real place** when it matters (the shop floor, a phone outdoors).
3. **Ask them to think aloud. Do not help, do not explain, do not defend.** When they ask, answer "what would you
   do if I weren't here?"
4. **Write down** where they hesitated, where they went wrong, what they said, how long it took, whether they
   finished.
5. **Sort** what you saw: blocked the job, slowed it, annoyed. Fix blockers first; one person's taste is not a
   finding.

The skill can prepare the script, the tasks and a note sheet, and turn the notes into findings with the critique
severities ([critique.md](../modes/critique.md)). It cannot replace the sessions.

## After release: did it work?

Before building, the brief named a success sign and a kill criterion ([interrogate.md](../modes/interrogate.md)).
After release:

- **One number that matches the goal** (people who finish booking, time to find an invoice, tickets about X), its
  value before, and a date to look (usually one to two weeks of normal use).
- **One guardrail** that must not get worse (refunds, errors, support load, sales).
- **The event that measures it** is added with the change, not later. If the product has no analytics, the number
  is counted by hand from tickets, orders or logs.
- **On the date:** better, keep; flat, ask why before adding more; worse, or the guardrail broke, roll back and
  rethink. Write the result next to the decision record ([decide.md](../modes/decide.md)).

## What not to do

- Ask people what they would like or whether they would use it; watch what they do.
- Count a launch as success because nobody complained.
- Run a test with colleagues who built it, or with leading tasks ("click Export to get your invoice").
- Change three things at once and then guess which one moved the number.
