---
title: "14.10. arena"
description: "The arena package: an Arena<T> that owns values in slots, and an Index<T> for each that answers None once its value is removed."
---
`arena.Arena<T>` owns values in slots, and hands out an `arena.Index<T>` for each. An index is a `Copy` value of two numbers that a struct, a slice or a map holds where a pointer would go.

`Get`, `GetMut` and `Remove` answer `None` for an index whose value was removed, however many values its slot has held since. Every slot carries a generation that a removal raises, and an index remembers the one it was issued with. [Arenas and indices](/book/13-arenas-and-indices/) is about it.

```snello
# package main
#
# import (
# 	"arena"
# 	"fmt"
# )
#
# func main() {
a := arena.New<string>()
x := a.Insert("x")
fmt.Println(a.Get(x))                // Some("x")
fmt.Println(a.Remove(x), a.Get(x))   // Some("x") None
# }
```

```text
Some("x")
Some("x") None
```
