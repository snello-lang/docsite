---
title: "12.3. Generic enums"
description: "A generic enum, how its variants find their type arguments, and why a type may refer to itself only with arguments that do not grow."
---
An enum may be generic too, and may refer to itself through an owned pointer:

```snello
# package main
#
# import "fmt"
#
enum Tree<T> {
	Leaf(v T)
	Branch(left *Tree<T>, right *Tree<T>)
}
#
# func main() {
# 	t := Branch(&Leaf("a"), &Leaf("b"))
# 	match t {
# 		Leaf(v) => fmt.Println(v),
# 		Branch(left, right) => fmt.Println("branch"),
# 	}
# }
```

A `match` on a `Tree<string>` binds `v` as a `string`, and must cover every variant as for any enum.

A variant finds its type arguments the way a generic function does ([Generic functions](/book/12-generics/05-generic-functions/)). `Leaf(1)` is a `Tree<int>`, and `var t Tree<f64> = Leaf(1)` makes the `1` an `f64`. A variant without fields has only its context to go by: `o := Nothing` is refused, while `var o Opt<int> = Nothing` is fine.

## Arguments that do not grow

A generic type may refer to itself only with arguments that do not grow. `Tree<T>` inside `Tree` is fine. `struct S<T> { s *S<S<T>>? }` is refused: an `S<int>` would need an `S<S<int>>`, which would need an `S<S<S<int>>>`, and each is a type of its own when the program is compiled.

The same holds for two types that refer to each other. It holds too for a function that calls itself, or another that calls it back, with a growing argument: `Deep(W{v: x}, n - 1)` inside `Deep<T>` is refused the same way.
