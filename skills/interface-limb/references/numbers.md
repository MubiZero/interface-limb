# Honest numbers and charts

Numbers are where an interface most easily misleads, usually by accident: a cut axis, a percent of an unknown base,
a total that does not add up. People act on them: they reorder stock, fire a supplier, panic about a drop.

## Contents
- Formatting
- Precision and rounding
- Comparisons need a base
- Charts that do not lie
- Time and freshness
- Missing, partial and small data

## Formatting

- The locale's separators and currency position ("1 234,50 ₽", "$1,234.50"), never hand-built strings
  ([i18n.md](i18n.md)). Tabular figures in tables and anywhere numbers update in place.
- Units always: "12 min", "4.2 kg", "3 of 9 shops". A bare number is a riddle.
- Big numbers abbreviated only where scanning matters ("1.2M"), with the exact value one tap or hover away.
- Negative money is "−120.00" or in parentheses by the locale's custom; color alone never carries the sign.

## Precision and rounding

- Show the precision the decision needs: revenue to the currency unit on a dashboard, to the cent on a receipt;
  "+8.7 %" not "+8.6923 %".
- Rounded parts must still add up to the shown total, or say "figures rounded".
- Never round a threshold across a line people act on (98.6 % shown as "99 %" next to a 99 % target).

## Comparisons need a base

- A change says what it is compared with: "+12 % vs. last Sunday", not "+12 %".
- Percent changes on tiny bases mislead ("+300 %" from 1 to 4); show the counts beside them.
- Compare like with like: the same weekday, the same hours so far today against the same hours of the usual day,
  not a full day against a half day.
- Up is not always good: color the change by meaning (costs rising is bad), and say it in words or an arrow too.

## Charts that do not lie

- **Bars start at zero.** A cut axis on bars exaggerates; if the differences are small, use a line or show the
  difference itself.
- **One axis per chart.** Two y-axes let any two series look correlated; use two small charts.
- **The right form:** a trend over time is a line; a comparison of categories is sorted bars; parts of a whole with
  two or three parts can be a bar split, rarely a pie; a single number with its target is a number and a bar.
- **Label directly** at the end of lines and bars instead of a legend to decode; fewer gridlines, real units.
- **Color by meaning,** consistent across the product: the same series has the same color everywhere; a highlight
  color only on what the reader must notice ([visual.md](visual.md)).
- No 3D, no decorative gradients in data, no animation that delays reading.

## Time and freshness

Every number that ages carries its time: "as of 14:05", "today so far", "last 30 days". A live number updates in
place; a stale one says so ([system.md](../modes/system.md)). Time ranges are explicit about time zones when people
work across them.

## Missing, partial and small data

Zero, unknown and not applicable are different: "0", "no data yet", "n/a" each mean something else; say which. A
partial period is marked ("December so far"). Averages over a handful of items say how many ("avg of 3 orders").
Sample data in a mock or demo is labeled as sample on the screen.
