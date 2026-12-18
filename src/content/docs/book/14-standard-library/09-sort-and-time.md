---
title: "14.9. sort and time"
description: "Sorting and searching a slice with sort, and spans, instants, formats and layouts of time with time.Duration and time.Time."
---
`sort.Sort` orders a slice in place, least first, by the `Cmp` of its element type. So it takes any slice whose elements are `Ord`: numbers, strings, and a struct or enum that lists `Ord` and gets `Cmp` derived from its fields ([The standard traits](/book/11-traits/11-the-standard-traits/)). `SortBy` takes the order from a function instead.

- Both lend the slice `mut` and move its elements within it; nothing is copied.
- The sort is stable: elements that compare equal keep their order.
- A comparison that is not an order, a NaN among floats or a function that contradicts itself, leaves the order unspecified. Every element is still in the slice once.

`Search` finds a value in a sorted slice, or the index where it would go.

```snello
# package main
#
# import (
# 	"fmt"
# 	"sort"
# )
#
# struct Score {
# 	name  string
# 	value int
# }
#
# func main() {
# 	nums := []int{5, 1, 4, 8, 3}
# 	scores := []Score{{name: "bo", value: 2}, {name: "al", value: 3}}
sort.Sort(mut nums)
fmt.Println(nums, sort.IsSorted(ref nums), sort.Search(ref nums, 4))   // [1 3 4 5 8] true 2
sort.SortBy(mut scores, func(a ref Score, b ref Score) bool { return a.name < b.name })
# }
```

```text
[1 3 4 5 8] true 2
```

## Durations and instants

`time.Duration` is a span of time in nanoseconds, a number type declared over `i64`. So it adds, compares and multiplies by an integer as a number does. The constants let one be written as a product: `10 * time.Millisecond` is a `Duration`, because the literal takes its type from the constant beside it.

`time.Time` is an instant, a `Copy` struct that compares with `==` and `<` and has `Add`, `Sub`, `Before` and `After`. `Now` reads the clock, `Since` measures from a `Time`, and `Sleep` waits.

```snello
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func main() {
start := time.Now()
time.Sleep(2 * time.Millisecond)
fmt.Println(time.Since(start) >= 2*time.Millisecond)   // true
# }
```

```text
true
```

## Printing them

A `Duration`'s `String` gives it as Go prints one:

- hours, minutes and seconds, with the zero leading units left out and the fraction without its trailing zeros: `72h3m0.5s`, `1h30m0s`, `-10s`;
- under a second, the unit that makes the first digit nonzero: `1.5ms`, `2µs`, `999ns`;
- `0s` for zero.

`Duration` lists `fmt.Stringer`, `type Duration i64 impl fmt.Stringer`, so `fmt.Println(d)` prints that form, as Go's does.

`Round(m)` rounds to the nearest multiple of `m`, a half away from zero, and `Truncate(m)` rounds toward zero. Both leave `d` alone for an `m` of zero or less. `Abs` drops the sign. The longest and the most negative `Duration` behave as Go's do.

A `Time` lists `fmt.Stringer` and prints in UTC as Go's does, the nanoseconds without their trailing zeros and only when there are any: `time.Unix(1700000000, 500)` prints `2023-11-14 22:13:20.0000005 +0000 UTC`. Go prints the local zone and, for a `Time` from `Now`, the monotonic reading after `m=`; Snello prints UTC and no reading.

```snello
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func main() {
fmt.Println((90 * time.Second).String(), (1500 * time.Nanosecond).String())   // 1m30s 1.5µs
fmt.Println((time.Minute + 31*time.Second).Round(time.Minute).String())       // 2m0s
fmt.Println(time.Unix(951782400, 123456789))   // 2000-02-29 00:00:00.123456789 +0000 UTC
# }
```

```text
1m30s 1.5µs
2m0s
2000-02-29 00:00:00.123456789 +0000 UTC
```

## Layouts

`Format` writes a `Time` as a layout of strftime's directives says:

| Directive | Writes |
|---|---|
| `%Y`, `%m`, `%d` | the year, the month, the day |
| `%H:%M:%S` | the clock |
| `%B`, `%A` | the month's and the weekday's names |
| `%.f` | a point and the fraction of a second, in as few of three, six or nine digits as hold it, and nothing at all for none |
| `%z`, `%:z`, `%Z` | the zone, which is UTC |

A dash after the percent sign leaves the zeros off a number, `%-d`, and an underscore puts spaces in their place.

The compiler checks a layout as it checks a `fmt` format. So a layout is a literal or a constant, and a directive that does not exist is a compile error.

`Parse` reads a text by a layout, and gives a `ParseError` naming what was wrong and where: `parsing time "2026-13-01" as "%Y-%m-%d": month out of range`. The constants `RFC3339`, `RFC3339Nano`, `DateTime`, `DateOnly`, `TimeOnly` and `Kitchen` are the layouts programs meet most.

```snello
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func main() {
t := time.Unix(1794431045, 123456789)
fmt.Println(t.Format(time.RFC3339Nano))                         // 2026-11-11T21:04:05.123456789+00:00
fmt.Println(t.Format("%A, %-d %B %Y at %I:%M %p"))             // Wednesday, 11 November 2026 at 09:04 PM
fmt.Println(time.Parse(time.DateTime, "2026-11-11 05:04:05"))   // Ok("2026-11-11 05:04:05 +0000 UTC")
# }
```

```text
2026-11-11T21:04:05.123456789+00:00
Wednesday, 11 November 2026 at 09:04 PM
Ok("2026-11-11 05:04:05 +0000 UTC")
```
