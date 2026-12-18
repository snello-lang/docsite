---
title: "13.2. arena.Arena<T> and arena.Index<T>"
description: "An arena.Arena<T> owns its values and hands out an arena.Index<T> for each: how to insert, get, change and remove a value."
---
An `arena.Arena<T>` owns values, and an `arena.Index<T>` names one of them:

```snello
# package main
#
import "arena"
# import "fmt"

# func main() {
a := arena.New<string>()
x := a.Insert("x")         // Index<string>
y := a.Insert("y")
fmt.Println(a.Len(), a.Get(x), a.Get(y))   // 2 Some("x") Some("y")
# }
```

```text
2 Some("x") Some("y")
```

| Method | What it does |
|---|---|
| `Insert` | takes the value, which the arena owns from then on, and returns an `Index<T>` |
| `Get` | lends the value the index names |
| `GetMut` | lends it for changing |
| `Remove` | moves it back out |
| `Len` | counts the values held |

`Get`, `GetMut` and `Remove` each return an `Option`, because the index may be stale.

An `Index<T>` is a struct of two numbers, so it is `Copy`, `Eq` and `Hash`. It is compared with `==`, kept in a struct or a slice, and used as a map key. It carries its element type, so an `Index<Node>` cannot be handed to an `Arena<Edge>`.

The type is given to `New` when nothing else fixes it, `arena.New<Node>()`. A field of a declared type does not infer it.
