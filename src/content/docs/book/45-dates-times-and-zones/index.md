---
title: "45. Dates, times and zones: time"
description: "A program meets time in three shapes, and time gives each its own type so that one is never mistaken for another:"
---
A program meets time in three shapes, and `time` gives each its own type so that one is never mistaken for another:

| Shape | Type | Example |
|---|---|---|
| An instant, the same moment everywhere | `Time` | when a request arrived, a deadline |
| An instant read in a place's time zone | `Zoned` | a meeting at 11:30 in Paris |
| A date or a time of day that names no zone | `PlainDate`, `PlainTime`, `PlainDateTime` | a birthday, an opening hour, a spreadsheet's timestamp |

A `Duration` is an exact span, `90 * time.Minute`; a `Period` is a span of the calendar, a month whatever its days.
