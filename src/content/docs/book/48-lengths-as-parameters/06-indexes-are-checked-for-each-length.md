---
title: "48.6. Indexes are checked for each length"
description: "A constant index into [N]T is checked for each length the program uses, and the error is reported where the length is given."
---
A constant index into `[N]T` is checked when the program uses the declaration with a length. The error is reported where that use is:

```snello compile_fail
# package main
#
func fifth<N: int>(xs ref [N]int) int {
	return xs[5]
}

# func main() {
small := [4]int{}
_ = fifth(ref small)                   // ERROR "fifth<4>: index 5 out of bounds for [4]int"
# }
```

Every other index is checked when the program runs, as every index is. That includes an index in a generic declaration of another package, used from yours.
