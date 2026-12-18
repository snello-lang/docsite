---
title: "48. Lengths as parameters"
description: "A generic declaration can take an array's length as a parameter, N: int, beside its types, and the program chooses it where it uses the declaration."
---
An array carries its length in its type: `[4]f64` and `[3]f64` are two types. A generic declaration can take that length as a parameter beside its types, written `N: int`, and the program chooses it where it uses the declaration:

```snello
# package main
#
struct Ring<T, N: int> {
	slots [N]T?
	head  int
	count int
}

func Sum<N: int>(xs ref [N]f64) f64 {
	total := 0.0
	for i := 0; i < N; i++ {
		total += xs[i]
	}

	return total
}

# func main() {
# 	samples := [4]f64{1, 2, 3, 4.5}
r := Ring<string, 64>{}            // 64 slots, in r itself
total := Sum(ref samples)          // samples is a [4]f64, so N is 4
# }
```

This chapter shows how to declare a length parameter, give it and use it, how to make arrays of its length, and how `buffer.Fixed` holds owned values in place. It ends with what a length costs and why it stays memory safe. The program [`examples/ring`](https://github.com/snello-lang/snello/tree/main/examples/ring) in Snello's repository is a bounded queue built on a length parameter.

The reasoning behind length parameters is in the design note [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md#a-length-as-a-generic-parameter).
