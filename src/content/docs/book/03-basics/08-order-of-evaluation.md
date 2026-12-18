---
title: "3.8. Order of evaluation"
description: "The order Snello evaluates expressions and assignments in: left to right, with every value made before an assignment stores it."
---
Everything is evaluated left to right: a call's arguments, a literal's elements, the two sides of an operator.

## Assignments

An assignment evaluates, left to right, the indexes and keys of the places it writes, then the values it writes. Only then does it store them:

```snello
# package main
#
# import "fmt"
#
# func main() {
# 	xs := []int{0, 0, 0}
# 	i := 0
# 	m := map[int]int{}
# 	n := map[string]int{}
# 	count := 0
# 	next := func() int {
# 		count += 1
# 		return count
# 	}
xs[i], i = 5, 2          // writes xs at the old i, then sets i
m[next()] = next()       // the first call gives the key, the second the value
n["a"] = len(n)          // len counts no entry for "a": the entry is made by the store
# 	fmt.Println(xs, i, m, n)
# }
```

```text
[5 0 0] 2 map[1:2] map[a:0]
```

The rest of a place is reached at the store, after every value is made: the borrow it is written through, `*r`, the struct a field is in, or a call that gives it. The compiler checks the assignment in that order. So `*r = drained(v)` is refused when `r` borrows from `v`, since `drained` takes `v` before the store writes through `r`.

## Compound assignments

A compound assignment works in three steps:

1. It reads its place, as the left operand of the operator it stands for.
2. It evaluates its value.
3. It reaches the place again, to store.

So:

- `c += tick(mut c)` adds to `c` as it was before `tick` ran.
- `s += f(mut s)` appends to the old text.
- `m["a"] += f(mut m)` adds to the entry as it was, or to the zero value when there was none; the store makes the entry.
- `xs[0] += grow(mut xs)`, where the value grows the slice the place is in, writes the sum into the slice as it is after the growth.

## && and ||

`&&` and `||` evaluate their right side only when the left one leaves the answer open, as in Go.
