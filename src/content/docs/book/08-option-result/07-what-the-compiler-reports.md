---
title: "8.7. What the compiler reports"
description: "The messages the compiler prints for nil, a match that misses a case, and ? used where the function returns the other kind."
---
The compiler prints these messages for the code in this chapter:

| Message | When |
|---|---|
| `nil is not defined; an absent value is None` | `nil` is written; Snello has none |
| `this match does not cover Failed(_)` | a `match` leaves out a case |
| `? returns an io.Error to the caller, and size returns an int?` | `?` is used on a result in a function that returns an optional |
