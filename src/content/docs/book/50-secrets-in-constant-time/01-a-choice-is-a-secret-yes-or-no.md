---
title: "50.1. A Choice is a secret yes or no"
description: "A subtle.Choice is a true or a false that is still a secret: no if takes one, and Declassify turns it into a bool."
---
`EqualBytes` returns no `bool` but a `subtle.Choice`: a true or a false that is still a secret. A program cannot act on one by accident:

- `if choice` does not compile: `if needs a bool, and choice is a subtle.Choice`.
- Two of them have no `==`.
- One prints as `subtle.Choice`, never as its value.

| Makes a `Choice` | True when |
|---|---|
| `FromBit(bit)` | the lowest bit of a `u64` is 1 |
| `Equal(a, b)`, `Less(a, b)` | two integers of one type are equal, or the first is less |
| `EqualBytes(ref a, ref b)` | two byte slices hold the same bytes; slices of different lengths never do |

Choices join with `And`, `Or`, `Xor` and `Not`.

When the answer is no longer a secret, because the program is about to send it, `Declassify` gives the `bool`. The word is there to be searched for: each place it stands is a place where the program says that this may be known.
