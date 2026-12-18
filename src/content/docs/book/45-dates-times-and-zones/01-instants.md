---
title: "45.1. Instants"
description: "A Time is an instant: seconds and nanoseconds since 1970 in UTC, with a monotonic clock reading that Sub and Since measure on."
---
`time.Now()` is a `Time`: seconds and nanoseconds since 1970 in UTC, with a reading of the monotonic clock that `Sub` and `Since` measure on.

- Its accessors, its `Format` and its `String` read it in UTC: `2026-12-02 10:30:00 +0000 UTC`.
- `==` means the same instant.
- A `Time` is `Copy`: it allocates nothing and is passed by value.

```snello title="instant.snello"
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func work() {}
#
# func main() {
start := time.Now()
work()
fmt.Println(time.Since(start))                    // 1.25s
deadline := start.Add(5 * time.Second)
# 	_ = deadline
# }
```

## Making a Time

- `Date(year, month, day, hour, min, sec, nsec)` returns the `Time` of a UTC date, or `None` for a date that does not exist, 30 February.
- `Unix`, `UnixMilli` and `UnixMicro` make one from a count since 1970, and the methods of the same names give the count back.
