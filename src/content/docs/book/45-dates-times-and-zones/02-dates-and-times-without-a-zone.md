---
title: "45.2. Dates and times without a zone"
description: "PlainDate, PlainTime and PlainDateTime hold a day, a time of day, or both, tied to no zone; Until counts a Period between two dates."
---
A birthday is a day, not an instant. Kept as midnight UTC, 1 March is still 28 February in New York: the classic bug. Three types hold a date or a time tied to no zone:

| Type | Holds |
|---|---|
| `PlainDate` | a day of the calendar |
| `PlainTime` | a time of day |
| `PlainDateTime` | both |

```snello title="plain.snello"
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func run() ()? {
due := time.PlainDate.Of(2026, time.January, 31)?
fmt.Println(due.AddDate(0, 1, 0))                 // 2026-02-28, the day clamped to the month's last
year, week := due.ISOWeek()                      // 2026, 5: Saturday of ISO week 5

opens := time.PlainTime.Of(9, 0, 0, 0)?
fmt.Println(opens.Add(15 * time.Hour))            // 00:00:00, around the clock
start := due.At(opens)                            // 2026-01-31T09:00:00
# 	_ = year
# 	_ = week
# 	_ = start
# 	return Some(())
# }
#
# func main() {
# 	_ = run()
# }
```

```text
2026-02-28
00:00:00
```

- `Of` returns `None` for a day the month lacks; nothing is carried into the next month.
- The three are `Copy`, compare with `Before`, `After` and `Cmp`, key a map, and print in ISO 8601.
- A year past 9999 is written in ISO's expanded form, `+012345-01-31`.
- A `Time`'s `Date()`, `Clock()` and `DateTime()` give its UTC parts as these values.

## How long between two dates

`Until` gives a `Period`: years, months and days, the end not counted, the way an age is counted:

```snello title="period.snello"
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func run() ()? {
# 	birthday := time.PlainDate.Of(1985, time.September, 15)?
# 	today := time.PlainDate.Of(2026, time.November, 18)?
# 	start := time.PlainDate.Of(2025, time.January, 1)?
# 	end := time.PlainDate.Of(2026, time.January, 1)?
fmt.Println(birthday.Until(today))                // P41Y2M3D
fmt.Println(birthday.Until(today).Years)          // 41
fmt.Println(start.DaysUntil(end))                 // 365
# 	return Some(())
# }
#
# func main() {
# 	_ = run()
# }
```

```text
P41Y2M3D
41
365
```

- Whole months come first, then the days left, every part of one sign.
- From 31 January to 28 February is `P28D`, and to 1 March `P1M1D`, since a month after 31 January is 28 February.
- For a start before its end, `start.Add(start.Until(end))` is `end`.
- A `Period` prints in ISO 8601: `P0D` when zero, `-P1Y2M` when negative.
