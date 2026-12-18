---
title: "50.1. A Choice is a secret yes or no"
description: "EqualBytes returns no bool but a subtle.Choice, a true or a false that is still a secret."
---
`EqualBytes` returns no `bool` but a `subtle.Choice`, a true or a false that is still a secret. A program cannot act on one by accident: `if choice` does not compile, two of them have no `==`, and one prints as `subtle.Choice` and never as its value.

| Makes a `Choice` | True when |
|---|---|
| `FromBit(bit)` | the lowest bit of a `u64` is 1 |
| `Equal(a, b)`, `Less(a, b)` | two integers of one type are equal, or the first is less |
| `EqualBytes(ref a, ref b)` | two byte slices hold the same bytes; slices of different lengths never do |

Choices join with `And`, `Or`, `Xor` and `Not`. When the answer is no secret any more, since the program is about to send it, `Declassify` gives the `bool`. The word is there to be searched for: each place it stands is a place where the program says that this may be known.
