---
title: "45.1. Instants"
description: "time.Now() is a Time: seconds and nanoseconds since 1970 in UTC, with a reading of the monotonic clock that Sub and Since measure on."
---
`time.Now()` is a `Time`: seconds and nanoseconds since 1970 in UTC, with a reading of the monotonic clock that `Sub` and `Since` measure on. Its accessors, its `Format` and its `String` read it in UTC, `2026-12-02 10:30:00 +0000 UTC`, and `==` means the same instant. A `Time` is `Copy`: it allocates nothing and is passed by value.

```snello ignore
start := time.Now()
work()
fmt.Println(time.Since(start))                    // 1.25s
deadline := start.Add(5 * time.Second)
```

`Date(year, month, day, hour, min, sec, nsec)` returns the `Time` of a UTC date, `None` for one that does not exist, 30 February; `Unix`, `UnixMilli` and `UnixMicro` make one from a count since 1970, and the methods of the same names give the count back.
