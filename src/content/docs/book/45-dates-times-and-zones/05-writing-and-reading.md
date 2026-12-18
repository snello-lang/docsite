---
title: "45.5. Writing and reading"
description: "Layouts are strftime's and checked by the compiler; the zone's directives, the layout constants, and how strictly Parse and ParseInLocation read."
---
A layout is strftime's: `%Y-%m-%d %H:%M:%S`. The compiler checks every layout, a literal or a constant, against what it writes. A directive that does not exist, or an hour in a `PlainDate`'s layout, is a compile error, not wrong text:

```snello compile_fail title="layout.snello"
# package main
#
# import "time"
#
# func main() {
# 	d := time.PlainDate.Of(2026, time.December, 2) ?? return
d.Format("%F %H")    // d.Format: a PlainDate has no time of day: %H
# }
```

## The zone's directives and the layouts

The zone's directives:

| Directive | Writes |
|---|---|
| `%z` | `+0100` |
| `%:z` | `+01:00` |
| `%Z` | `CET` |
| `%Q` | the zone's IANA name, `Europe/Paris`, or its offset for a zone that has none |

The layout constants are `RFC3339`, `RFC3339Nano`, `DateTime`, `DateOnly`, `TimeOnly`, `Kitchen`, and `RFC9557`: RFC 9557's timestamp, with the zone in brackets.

```snello title="rfc9557.snello"
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func show(paris ref time.Location) ()? {
# 	meeting := time.Date(2026, time.December, 2, 10, 30, 0, 0)?.In(paris)
fmt.Println(meeting.Format(time.RFC9557))         // 2026-12-02T11:30:00+01:00[Europe/Paris]
# 	return Some(())
# }
#
# func main() {
# 	paris := time.LoadLocation("Europe/Paris").Expect("Europe/Paris")
# 	_ = show(ref paris)
# }
```

```text
2026-12-02T11:30:00+01:00[Europe/Paris]
```

## Reading

| Function | Reads |
|---|---|
| `Parse` | a `Time` |
| `PlainDate.Parse`, `PlainTime.Parse`, `PlainDateTime.Parse` | the plain values |
| `ParseInLocation` | a `Zoned`, in the zone the text names with `%Q`, else the one given |

```snello title="parse.snello"
# package main
#
# import "time"
#
# func run() Result<(), time.ParseError> {
z := time.ParseInLocation(time.RFC9557, "2026-07-02T11:30:00+02:00[Europe/Paris]", ref time.UTC())?
# 	_ = z
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("parse")
# }
```

Every parse is strict: text the layout does not describe is an error saying where.

For RFC 9557:

- An offset that disagrees with the named zone is refused, compared to the minute, since an offset is written to the minute. The zone's exact offset is then taken.
- `[!Europe/Paris]`, a zone marked critical, is read.
- Tags after the zone, `[u-ca=iso8601]`, are passed over, unless marked critical, `[!x=y]`, which is refused.
- A tag with no key or value, `[=]`, is refused.
- Tags are read only after a layout's `[%Q]` or `[%:Q]`; brackets elsewhere in a layout are its own text.

An abbreviation, `%Z`, must be the zone's at that time, and chooses between the two passings of a repeated hour.
