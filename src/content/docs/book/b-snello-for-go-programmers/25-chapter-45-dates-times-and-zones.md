---
title: "B.25. Chapter 45: Dates, times and zones"
description: "Unchanged: time.Now(), Duration and its constants, t.In(loc), time.LoadLocation(\"Europe/Paris\"), Timer, Ticker, Sleep."
---
Unchanged: `time.Now()`, `Duration` and its constants, `t.In(loc)`, `time.LoadLocation("Europe/Paris")`, `Timer`, `Ticker`, `Sleep`.

| In Go | In Snello |
|---|---|
| a `Time` carries its `*Location`; `==` compares the location too, so `Equal` exists | a `Time` is an instant, `Copy`, its `==` the same instant; `t.In(loc)` gives a `Zoned`, the instant in a zone |
| no date without a time; `cloud.google.com/go/civil` | `PlainDate`, `PlainTime`, `PlainDateTime` |
| `time.Date(2026, 2, 30, ...)` is 2 March | `PlainDate.Of(2026, time.February, 30)` and `time.Date` give `None` |
| 31 January plus a month is 3 March | 28 February, clamped |
| a time a zone skips or repeats: "the choice ... is not guaranteed" | `In` takes RFC 5545's rule; `Resolve` gives both choices |
| the layout `2006-01-02 15:04:05`, a typo printed as text | strftime's `%Y-%m-%d %H:%M:%S`, checked by the compiler |
| `LoadLocation` fails on Windows without `time/tzdata` or `zoneinfo.zip` | the library carries the database on Windows |
| `LoadLocation` reads the file each call; `europe/paris` loads on macOS alone | a zone read once and shared; names matched without regard to case |
| `AfterFunc(d, f)` | `AfterFunc(d, state, f)`: the task owns `state` and lends it to `f` |
