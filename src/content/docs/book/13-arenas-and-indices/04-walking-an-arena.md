---
title: "13.4. Walking an arena"
description: "How to walk an arena's values with their indices, and why the loop cannot insert or remove."
---
`a.Iter()` walks the values in the order of their slots, each with the index that names it. A `range` over the arena lent walks through it, lending the values for the loop:

```snello
# package main
#
# import (
# 	"arena"
# 	"fmt"
# )
#
# func main() {
# 	a := arena.New<string>()
# 	a.Insert("x")
# 	a.Insert("y")
for i, v := range ref a {
	fmt.Println(i, v)      // an Index<T> and a ref T
}
# }
```

The arena is lent for as long as the loop runs, so the body cannot insert or remove meanwhile. Collect the indices to change in a slice, and change after the loop.

A walk is a value with a `Next` method, as every walk over a collection of the standard library's packages is ([Control flow](/book/03-basics/07-control-flow/)).
