---
title: "45.4. Times a zone skips or repeats"
description: "Twice a year many zones move their clocks."
---
Twice a year many zones move their clocks. In spring Paris goes from 02:00 straight to 03:00, so 02:30 that day never happens; in autumn 02:00 to 03:00 happens twice. Reading such a time in a zone needs a rule, and `PlainDateTime.In` takes the one of RFC 5545, java.time and JavaScript's Temporal: a skipped time moves forward by the gap, a repeated one is its first passing.

```snello ignore
skipped := time.PlainDateTime.Of(2026, time.March, 29, 2, 30, 0, 0)?
fmt.Println(skipped.In(ref paris))                // 2026-03-29 03:30:00 +0200 CEST
```

A program that must choose for itself asks the zone with `Resolve`, whose answer is an enum the compiler holds a `match` to cover:

```snello ignore
match paris.Resolve(dt) {
	Unique(at) => book(at),
	Skipped(before, after) => book(after),        // or ask the user
	Repeated(earlier, later) => askWhich(earlier, later),
}
```

**The start of a day.** A day does not always begin at midnight: São Paulo moved its clocks at midnight, so 18 October 2015 began at 01:00. `StartOfDay` gives the first instant that exists; a day's end is the next day's start:

```snello ignore
today := time.Now().In(ref paris).StartOfDay()
```

`PlainDate.StartOfDay(loc)` is `None` for a day the zone skipped whole, as Samoa skipped 30 December 2011.

**Arithmetic in a zone.** `Add` adds an exact span, `AddDate` calendar days, keeping the time of day:

```snello ignore
noon := time.PlainDateTime.Of(2026, time.March, 28, 12, 0, 0, 0)?.In(ref paris)
fmt.Println(noon.AddDate(0, 0, 1))                // 2026-03-29 12:00:00 +0200 CEST, 23 hours later
fmt.Println(noon.Add(24 * time.Hour))             // 2026-03-29 13:00:00 +0200 CEST
```
