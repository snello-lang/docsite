---
title: "49.4. Masks"
description: "Comparing two vectors gives a Mask<T, N>, one lane true or false for each lane: Equal, NotEqual, Less, LessEqual, Greater and GreaterEqual."
---
Comparing two vectors gives a `Mask<T, N>`, one lane true or false for each lane: `Equal`, `NotEqual`, `Less`, `LessEqual`, `Greater` and `GreaterEqual`. A float lane compares as IEEE 754 says: a NaN is equal to nothing, itself included.

| Method | What it gives |
|---|---|
| `m.Any()`, `m.All()` | whether a lane is true, or every lane |
| `m.FirstSet()`, `m.LastSet()` | the first or the last true lane, `None` when there is none |
| `m.Count()` | how many lanes are true |
| `m.ToBits()` | the lanes as one integer, lane `i` bit `i` |
| `m.Select(a, b)` | lane `i` of `a` where lane `i` of the mask is true, of `b` where it is false |
| `And`, `Or`, `Xor`, `Not` | masks joined |

`Select` is an `if` over every lane at once, with no branch: the lanes of a vector of letters made upper case where they are lower case, the others left alone, is

```snello ignore
lower := block.GreaterEqual(simd.Vector<u8, 16>.Splat('a')).And(block.LessEqual(simd.Vector<u8, 16>.Splat('z')))
upper := lower.Select(block - simd.Vector<u8, 16>.Splat(32), block)
```
