---
title: "45. Dates, times and zones: time"
description: "The time package's types for instants, zoned times and plain dates, how zones are read, how times are written and parsed, and timers."
---
A program meets time in three shapes, and `time` gives each its own type, so that one is never mistaken for another:

| Shape | Type | Example |
|---|---|---|
| An instant, the same moment everywhere | `Time` | when a request arrived, a deadline |
| An instant read in a place's time zone | `Zoned` | a meeting at 11:30 in Paris |
| A date or a time of day that names no zone | `PlainDate`, `PlainTime`, `PlainDateTime` | a birthday, an opening hour, a spreadsheet's timestamp |

Two types measure spans:

- a `Duration` is an exact span, `90 * time.Minute`;
- a `Period` is a span of the calendar, a month whatever its days.

This chapter shows each shape in turn: instants, dates and times without a zone, and zones, with the times a zone skips or repeats. Then it shows how times are written and read, and how timers run a function later.

The reasoning behind the package is in the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md).
