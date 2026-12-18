---
title: "50.2. Acting on a Choice"
description: "Three functions do one thing or another by a Choice without a branch:"
---
Three functions do one thing or another by a `Choice` without a branch:

```snello ignore
smaller := subtle.Select(subtle.Less(a, b), a, b)          // a or b, and nothing tells which

_ = subtle.Assign(replace, mut key, ref fresh)             // key becomes fresh, or stays
_ = subtle.Swap(subtle.FromBit(scalar>>u64(i)), mut r0, mut r1)   // the two change places, or stay
```

They work on the predeclared integer types, `u8` to `u64`, `int` and the rest, and on slices of them; a type declared over one is converted first. `Assign` and `Swap` read and write every element either way, and return `false`, with nothing changed, for slices of different lengths.
