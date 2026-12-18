---
title: "50.3. Why not a mask of your own"
description: "Why a hand-written mask is not constant time in Snello: the optimizer sees through it, and only crypto/subtle's functions are kept as written."
---
Programs in other languages do this with a mask, all ones or all zeros, made from the secret bit:

```snello
# package main
#
# func main() {
# 	bit := 1
# 	a := []int{1, 2, 3}
# 	b := []int{4, 5, 6}
mask := 0 - (bit & 1)
for i := 0; i < len(a); i++ {
	a[i] = (a[i] & ^mask) | (b[i] & mask)
}
# }
```

It reads as if it took both slices every time. But the optimizer sees what the mask is for. In a release build, this loop reads only one of the two slices, the one the secret picks, which is the very thing the mask was to hide.

The results are right, so no test of them shows it. The functions of `crypto/subtle` are kept as they are written; a mask of a program's own is not.
