# Direction: read the brief, pick a deliberate aesthetic

Before tokens and components, decide *what this should be*. Skipping this is why AI UI defaults to
the same look. This file covers: (0) the direction card, scaled to the surface, (1) reading the brief and the
existing codebase, (2) the surface mode, (3) choosing a real aesthetic direction, (4) trust and vertical hints, and
(5) choosing a style and a font with their trade-offs visible.

## 0. The direction card: write it before the first line of code

A direction that stays in your head is skipped, and the result is a competent screen with no character: cold gray,
default blue, system font, every card the same weight. Write this card in a file next to the work, or in the mock (new screen, mock,
redesign; a one-property fix skips it); the owner gets one line of it, in plain words and fill every line with a decision, not an adjective. Scale it to the surface
(section 2): for work and reading surfaces (a till, an admin table, settings, a report) three lines are enough:
design read, color with its reason, type with its reason. The full card, signature included, is for surfaces that
must persuade or create an experience (a landing page, onboarding, a media app). A signature invented for a settings
page is decoration, and decoration on a work surface costs attention.

```
Design read:   <page kind> for <audience>, <vibe>, <density>
Scene:         <who, where, what light and mood>: forces light or dark, calm or energetic
References:    <2-3 shipped products that solve this exact pattern> + anti-reference <what it must not become>
Brand idea:    <one sentence: what this product feels like and why>, e.g. "calm studio tool: forest green, warm paper"
Color:         <hue and why>, commitment level (restrained / committed / full / drenched), neutrals tinted toward the hue
Type:          <families or the system stack on purpose>, scale ratio, where the display weight goes
Signature:     <persuade and experience surfaces only: the one decision only this product would make>
```

**References: the owner's first.** Products the owner loves or hates for this job outrank anything you find
([interrogate.md](../modes/interrogate.md)). When the direction is open and the owner gave none, look at 2-3 real
shipped examples of the pattern once (a design-gallery connector if one is available, otherwise web search and the
products' own docs and screenshots). Write down three things they do that matter to the job, and which you borrow.
Designing a known pattern from memory gives the average of all of them; copying the same "best three" every time
gives a new average.

**Default detector.** If the accent is the framework's default blue or indigo, the neutrals are pure cool gray, the
brand mark is a black square with a letter, and a stranger could guess the look from the category, it is the reflexive
default: change the hue with a reason, tint the neutrals toward it, give the mark a shape. A blue accent is fine when
the card says why (fintech trust, a link-heavy tool); it is not fine as the absence of a decision.

**Identity test, at the end.** Cover the logo and the product name. Could this be any SaaS? It passes when at least
three choices are visibly this product's: the brand mark, an accent with a logic, one icon language used on every
nav item and row, a signature detail, copy in the product's voice, a data treatment of its own (usage bars with
thresholds, not a bare progress element).

## 1. Read the brief, and read the codebase first

**Infer the brief** from six signals: page kind, vibe words, reference signals (URLs/screenshots/
competitors), audience, existing brand assets, and quiet constraints (accessibility, regulated
industry, public sector). Then emit a one-line **Design Read** so your direction is explicit and
correctable:

> "Reading this as: *{page kind}* for *{audience}*, with a *{vibe}* language, leaning toward
> *{design system / aesthetic family}*."

Questions follow [interrogate.md](../modes/interrogate.md): never ask what the brief or the code answers, never ask
the owner to pick an aesthetic lane; when the read genuinely forks on something only the owner knows (who it is for,
what it must achieve), ask it as a choice with your recommendation. Don't dump a questionnaire.

**If a codebase already exists, match it, don't rewrite it.** Detect the existing design system
first: read CSS variables / Tailwind config, the installed component library, current fonts, spacing,
and radii. Use **one design system per project; never mix two.** New UI should look like it always
belonged. For a redesign, work **Scan → Diagnose → Fix**: scan the stack and existing patterns;
diagnose every generic pattern, weak spot, and *missing state*; fix with targeted upgrades that work
*with* the stack. Apply changes in max-impact order: **fonts → color → hover/active states → layout &
spacing → replace generic components → add loading/empty/error states → type-scale polish.**

## 2. The surface mode

The surface decides how much ambition, density and motion the design may spend. Name it in the design read.

| Mode | Examples | Spend | Do not spend on |
|---|---|---|---|
| **Operate** | till, dispatch, admin, back office, settings | speed, big frequent actions, recovery from errors, calm | signature moments, decorative motion, novelty |
| **Tool for hours** | task tracker, editor, analytics, inbox | density, keyboard and command menu, instant response, quiet chrome | onboarding theatre, playful motion on frequent actions |
| **Read** | docs, reports, help, articles | type, line length, heading hierarchy | color and motion |
| **Persuade** | landing page, first run, pricing | character, one signature, honest specific claims | density, fake urgency |
| **Experience** | media, portfolio, games, brand worlds | atmosphere, motion as content | (most budgets are open here) |
| **Glance** | in-vehicle, kiosk, wall display, watch | reading in about two seconds, very large targets, day and night | small text, dense lists, motion while the person must look away |
| **Risky** | money, health, deletion, permissions | visible consequences, confirmation of scope, a way back | novelty for its own sake |

One product has several modes: a booking app is Persuade on its landing page and Operate in the staff calendar.
Decide per surface, and keep the system shared.

## 3. Choose a real direction (not adjectives)

- **Write a scene sentence:** one line of physical context, *who* uses this, *where*, *under what
  light/mood*. Specific enough to force a dark/light, calm/energetic choice. E.g. "A PM reviewing
  analytics in a dim office at 6 PM, anxious about tomorrow's launch" → dark, high-contrast, restrained
  motion.
- **Name anchor references, not adjectives.** "Stripe's dashboard," "a film-noir title sequence", not
  "modern" or "clean." Also name an **anti-reference**: what it must *not* become.
- **Run the AI-slop test:** if you can guess the look from the product category alone, it's the
  reflexive default: push further, with a reason from the brief, not with the next fashionable list
  ([anti-slop.md](anti-slop.md)).
- **Pick a color-commitment level** (you don't have to stay "restrained"): *Restrained* (neutrals + ≤10%
  accent) / *Committed* (one saturated hue across 30–60% of the surface) / *Full palette* (3–4 named
  roles) / *Drenched* (the surface itself is the color).

## 4. Trust and vertical: hints, not recipes

The same component should be designed differently depending on the product's vertical. The governing
axis is **trust level**. The table is a set of biases to check against the brief and the owner's references, never
a palette to copy: copied, it produces the average look of the category.

| Vertical | Palette / mood | Density & motion | Must-haves | Avoid |
|----------|----------------|------------------|-----------|-------|
| Fintech / banking / legal / gov / insurance | Navy + trust-blue + restrained accent; AAA contrast | Calm, low motion | Visible security/credibility signals, data legibility (tabular-nums, IBM Plex Sans-style) | **AI purple/pink gradients**, playful styles |
| Healthcare / senior / mental health | Calm blue + health green | Low motion, generous | **16px+ body (18px+ senior), WCAG AAA**, red reserved for alerts | Neon, dense data, motion-heavy |
| Analytics / dashboards | Dark (OLED) base + red/green semantic | High density, real-time number animation | High contrast, virtualized long lists, tabular-nums | Light-mode-by-default, decorative motion |
| Consumer e-commerce | Vibrant, urgency colors | Card hover-lift ~200ms | Fast scanning, social proof | (Luxury flips this →) |
| Luxury / premium | Minimal, premium palette | Slow 400–600ms reveals, lots of space | Restraint, large imagery | Vibrant/playful, urgency clutter |
| Creative agency / portfolio | Bold, expressive | High variance + motion | Distinctive type, real work shown | Corporate minimalism, hidden portfolio |
| AI / chatbot | Neutral base; purple is the category's default, so choose it only with a reason | Streaming text, typing indicators | Label AI content, thumbs-up/down + regenerate | A 10s spinner instead of streaming |
| Kids / education | Playful pastels, claymorphism | Gamified progress motion | Big targets, friendly tone | Finance/legal seriousness |

Decision flow: **classify the product → load its vertical defaults → use them to *bias* (not dictate)
style/palette/font choice → apply conditional overrides** (`if_luxury → slower reveals + premium
palette`, `if_low_performance → fall back to flat`, `if_light_mode_needed → ship a theme toggle`) →
**attach the vertical's anti-patterns** as guardrails.

## 5. Style & font selection, with tradeoffs visible

Choose an aesthetic style *with its costs in view*, not just for looks:

| Style | Best for | Do NOT use for |
|-------|----------|----------------|
| Minimalism / Flat | Almost anything; the safe, performant, AAA-friendly fallback |, |
| Glassmorphism | Modern SaaS, dashboards, modal overlays | Low-contrast backgrounds, a11y-critical, perf-limited |
| Neumorphism / Soft UI | Wellness, meditation, minimal | Data-heavy, high-contrast needs (low contrast is its weakness) |
| Brutalism | Portfolios, editorial, counter-culture | Corporate, conservative, professional customer-facing |
| Claymorphism | Kids, education, casual onboarding | Finance, legal, medical, anything serious |
| Bento grid | Dashboards, feature overviews, creator tools | Linear reading flows |
| Dark / OLED | Coding, analytics, entertainment, low-light | Print-first, color-accuracy-critical |
| Aurora / Liquid glass | Premium hero/creative sections | Data-heavy or content-heavy screens, perf-limited |

**Fonts: a procedure, not a list.** Any list of "good pairings" becomes the next default the moment a model reads
it. Choose instead:

1. **Reading conditions:** sizes in use, viewing distance, density, light; a dense tool needs a face with a tall
   x-height and clear figures, a glance surface needs open shapes at large sizes.
2. **Languages:** every script the product ships (Cyrillic, Arabic, CJK, Devanagari), with real glyph coverage and
   matching weights; the longest language sets the layout.
3. **Numbers:** tabular figures for prices, times and tables; distinguishable 1, l and I where codes are typed.
4. **Voice:** one sentence on what the face says about the product, from the brief.
5. **Cost:** license, file size and loading behavior; the platform's system font is a legitimate, fast choice.
6. **Test** on real content in every language before committing; one family across weights is often enough.

Display faces are headlines-only, never body.

## Multi-page consistency

If the product has no design system yet (see [design-system.md](design-system.md), maturity 0–1), write one **`design-system/MASTER.md`** as the source of truth (tokens,
palette, type, key component CSS, the vertical's anti-patterns, the pre-flight checklist), and a
per-page file that records only *deviations*. Rule: check the page file first; if it specifies
something it overrides MASTER; otherwise MASTER governs. This keeps many screens coherent.


## 6. What "premium" means to this buyer: decide it before prompting

"Make it pop" and "make it premium" leave the model to guess, and the guess is the generic look.
Buyers read the look as a story about care: a look that came straight from a prompt says nobody here
cared, and that costs most with the customers who spend most and in high-trust fields (health,
finance, law), where a careless look makes people wonder what else was skipped.

- **Name the feeling for this buyer** in one line: calm and warm, sharp and fast, dense and exact,
  playful but serious. That line drives palette, type, density and motion.
- **Feed real references, not adjectives.** Two to four screens from shipped products that solve the
  same problem (Mobbin, the category leaders) and one anti-reference. Say what to take from each.
- **Give the model a designer's rules**, not taste words: this skill, the product's tokens, the pattern
  catalog.
- **Add one thing only this product would have**: its own icon set or illustration language, a type
  choice, a status color system, a signature interaction. "Fine" is what everyone ships now; the
  signature is the proof of care. Name it before release: "the one decision in this screen only we
  would have made is…".
- **The website is the first preview of the product.** Build it from the product's own parts (real
  screens, real components, real data) so moving from site to app feels like one experience.
- **Design first, then build.** For anything structural, a mock (in the product's tokens) and a short
  spec agreed before code; then build to it. Ask the questions you are unsure of before executing
  rather than guessing the gaps.
