---
title: "45.2. Dates and times without a zone"
description: "A birthday is a day, not an instant: kept as midnight UTC, 1 March is still 28 February in New York, the classic bug."
---
A birthday is a day, not an instant: kept as midnight UTC, 1 March is still 28 February in New York, the classic bug. `PlainDate` is a day of the calendar, `PlainTime` a time of day, and `PlainDateTime` both, none of them tied to a zone:

```snello ignore
due := time.PlainDate.Of(2026, time.January, 31)?
fmt.Println(due.AddDate(0, 1, 0))                 // 2026-02-28, the day clamped to the month's last
year, week := due.ISOWeek()                      // 2026, 5: Saturday of ISO week 5

opens := time.PlainTime.Of(9, 0, 0, 0)?
fmt.Println(opens.Add(15 * time.Hour))            // 00:00:00, around the clock
start := due.At(opens)                            // 2026-01-31T09:00:00
```

`Of` returns `None` for a day the month lacks; nothing is carried into the next month. The three are `Copy`, compare with `Before`, `After` and `Cmp`, key a map, and print in ISO 8601. A year past 9999 is written in ISO's expanded form, `+012345-01-31`. A `Time`'s `Date()`, `Clock()` and `DateTime()` give its UTC parts as these values.

**How long between two dates.** `Until` gives a `Period`, years, months and days, the end not counted, the way an age is counted:

```snello ignore
fmt.Println(birthday.Until(today))                // P41Y2M3D
fmt.Println(birthday.Until(today).Years)          // 41
fmt.Println(start.DaysUntil(end))                 // 365
```

Whole months come first, then the days left, every part of one sign. From 31 January to 28 February is `P28D`, and to 1 March `P1M1D`, since a month after 31 January is 28 February. For a start before its end, `start.Add(start.Until(end))` is `end`. A `Period` prints in ISO 8601: `P0D` when zero, `-P1Y2M` when negative.
