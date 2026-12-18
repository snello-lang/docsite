---
title: "48. Lengths as parameters"
description: "An array carries its length in its type: [4]f64 and [3]f64 are two types."
---
An array carries its length in its type: `[4]f64` and `[3]f64` are two types. A generic declaration can take that length as a parameter beside its types, written `N: int`, and the program chooses it where it uses the declaration:

```snello ignore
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

r := Ring<string, 64>{}            // 64 slots, in r itself
total := Sum(ref samples)          // samples is a [4]f64, so N is 4
```

[`compiler/internal/backendtest/testdata/length-parameters.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/length-parameters.snello) is the program this chapter is cut from, and [`examples/ring`](https://github.com/snello-lang/snello/tree/main/examples/ring) is a bounded queue built on it; both run in release and debug builds.
