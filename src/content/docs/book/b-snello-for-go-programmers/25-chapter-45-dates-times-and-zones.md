---
title: "B.25. Chapter 45: Dates, times and zones"
description: "How Snello's time package compares with Go's: instants and zoned times, dates without a time, clamped months, strftime layouts and zones."
---
This page maps [Dates, times and zones](/book/45-dates-times-and-zones/) onto Go. These carry over unchanged: `time.Now()`, `Duration` and its constants, `t.In(loc)`, `time.LoadLocation("Europe/Paris")`, `Timer`, `Ticker` and `Sleep`.

| In Go | In Snello |
|---|---|
| A `Time` carries its `*Location`, and `==` compares the location too, so `Equal` exists | A `Time` is an instant, `Copy`, and its `==` means the same instant. `t.In(loc)` gives a `Zoned`: the instant in a zone ([Instants](/book/45-dates-times-and-zones/01-instants/)) |
| No date without a time; `cloud.google.com/go/civil` | `PlainDate`, `PlainTime`, `PlainDateTime` ([Dates and times without a zone](/book/45-dates-times-and-zones/02-dates-and-times-without-a-zone/)) |
| `time.Date(2026, 2, 30, ...)` is 2 March | `PlainDate.Of(2026, time.February, 30)` and `time.Date` give `None` |
| 31 January plus a month is 3 March | 28 February, clamped |
| A time a zone skips or repeats: "the choice ... is not guaranteed" | `In` takes RFC 5545's rule, and `Resolve` gives both choices ([Times a zone skips or repeats](/book/45-dates-times-and-zones/04-times-a-zone-skips-or-repeats/)) |
| The layout `2006-01-02 15:04:05`, with a typo printed as text | strftime's `%Y-%m-%d %H:%M:%S`, checked by the compiler ([Writing and reading](/book/45-dates-times-and-zones/05-writing-and-reading/)) |
| `LoadLocation` fails on Windows without `time/tzdata` or `zoneinfo.zip` | The library carries the database on Windows ([Zones](/book/45-dates-times-and-zones/03-zones/)) |
| `LoadLocation` reads the file on each call, and `europe/paris` loads on macOS alone | A zone is read once and shared, and names are matched without regard to case |
| `AfterFunc(d, f)` | `AfterFunc(d, state, f)`: the task owns `state` and lends it to `f` ([Timers](/book/45-dates-times-and-zones/06-timers/)) |
