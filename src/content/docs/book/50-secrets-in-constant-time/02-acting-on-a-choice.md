---
title: "50.2. Acting on a Choice"
description: "subtle.Select, Assign and Swap pick a value, copy a slice or swap two by a Choice, with no branch."
---
Three functions do one thing or another by a `Choice`, without a branch:

```snello
# package main
#
# import "crypto/subtle"
#
# func main() {
# 	a := 3
# 	b := 5
# 	replace := subtle.FromBit(1)
# 	key := []u8{1, 2, 3}
# 	fresh := []u8{4, 5, 6}
# 	scalar := u64(0b101)
# 	i := 2
# 	r0 := []u64{1, 2}
# 	r1 := []u64{3, 4}
smaller := subtle.Select(subtle.Less(a, b), a, b)          // a or b, and nothing tells which

_ = subtle.Assign(replace, mut key, ref fresh)             // key becomes fresh, or stays
_ = subtle.Swap(subtle.FromBit(scalar>>u64(i)), mut r0, mut r1)   // the two change places, or stay
# 	_ = smaller
# }
```

- **They work on the predeclared integer types,** `u8` to `u64`, `int` and the rest, and on slices of them. A type declared over one is converted first.
- **`Assign` and `Swap` read and write every element** either way.
- **For slices of different lengths,** `Assign` and `Swap` return `false` and change nothing.
