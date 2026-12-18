---
title: "50.3. Why not a mask of your own"
description: "Programs in other languages do this with a mask, all ones or all zeros made from the secret bit:"
---
Programs in other languages do this with a mask, all ones or all zeros made from the secret bit:

```snello ignore
mask := 0 - (bit & 1)
for i := 0; i < len(a); i++ {
	a[i] = (a[i] & ^mask) | (b[i] & mask)
}
```

It reads as if it took both slices every time. The optimizer sees what the mask is for, and in a release build this loop reads only one of the two, the one the secret picks, which is the very thing the mask was to hide. The results are right, so no test of them shows it. The functions of `crypto/subtle` are kept as they are written; a mask of a program's own is not.
