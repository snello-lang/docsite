---
title: "45.4. Times a zone skips or repeats"
description: "How a time that a zone skips or repeats is read, how a program chooses with Resolve, where a day starts, and arithmetic in a zone."
---
Twice a year many zones move their clocks:

- In spring, Paris goes from 02:00 straight to 03:00, so 02:30 that day never happens.
- In autumn, 02:00 to 03:00 happens twice.

Reading such a time in a zone needs a rule. `PlainDateTime.In` takes the one of RFC 5545, java.time and JavaScript's Temporal:

- a skipped time moves forward by the gap;
- a repeated time is its first passing.

```snello title="skipped.snello"
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func show(paris ref time.Location) ()? {
skipped := time.PlainDateTime.Of(2026, time.March, 29, 2, 30, 0, 0)?
fmt.Println(skipped.In(ref paris))                // 2026-03-29 03:30:00 +0200 CEST
# 	return Some(())
# }
#
# func main() {
# 	paris := time.LoadLocation("Europe/Paris").Expect("Europe/Paris")
# 	_ = show(ref paris)
# }
```

```text
2026-03-29 03:30:00 +0200 CEST
```

## Choosing for yourself

A program that must choose for itself asks the zone with `Resolve`. Its answer is an enum, which the compiler holds a `match` to cover:

```snello title="resolve.snello"
# package main
#
# import "time"
#
# func book(at time.Zoned) {
# 	_ = at
# }
#
# func askWhich(earlier time.Zoned, later time.Zoned) {
# 	_ = earlier
# 	_ = later
# }
#
# func main() {
# 	paris := time.LoadLocation("Europe/Paris").Expect("Europe/Paris")
# 	dt := time.PlainDateTime.Of(2026, time.October, 25, 2, 30, 0, 0) ?? return
match paris.Resolve(dt) {
	Unique(at) => book(at),
	Skipped(before, after) => book(after),        // or ask the user
	Repeated(earlier, later) => askWhich(earlier, later),
}
# }
```

## The start of a day

A day does not always begin at midnight. São Paulo moved its clocks at midnight, so 18 October 2015 began at 01:00. `StartOfDay` gives the first instant that exists; a day's end is the next day's start:

```snello title="start.snello"
# package main
#
# import "time"
#
# func main() {
# 	paris := time.LoadLocation("Europe/Paris").Expect("Europe/Paris")
today := time.Now().In(ref paris).StartOfDay()
# 	_ = today
# }
```

`PlainDate.StartOfDay(loc)` is `None` for a day the zone skipped whole, as Samoa skipped 30 December 2011.

## Arithmetic in a zone

`Add` adds an exact span. `AddDate` adds calendar days, keeping the time of day:

```snello title="arithmetic.snello"
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func show(paris ref time.Location) ()? {
noon := time.PlainDateTime.Of(2026, time.March, 28, 12, 0, 0, 0)?.In(ref paris)
fmt.Println(noon.AddDate(0, 0, 1))                // 2026-03-29 12:00:00 +0200 CEST, 23 hours later
fmt.Println(noon.Add(24 * time.Hour))             // 2026-03-29 13:00:00 +0200 CEST
# 	return Some(())
# }
#
# func main() {
# 	paris := time.LoadLocation("Europe/Paris").Expect("Europe/Paris")
# 	_ = show(ref paris)
# }
```

```text
2026-03-29 12:00:00 +0200 CEST
2026-03-29 13:00:00 +0200 CEST
```
