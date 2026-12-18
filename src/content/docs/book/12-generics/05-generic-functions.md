---
title: "12.5. Generic functions"
description: "How a function takes type parameters, how a call finds its type arguments, and how a method takes type parameters of its own."
---
A function takes type parameters the way a type does, after its name:

```snello
# package main
#
# import "fmt"
#
# struct List<T> {
# 	items []T
# }
#
# func (l mut List<T>) Push(v T) { l.items.Push(v) }
#
func Map<T, U>(l List<T>, f func(T) U) List<U> {
	out := List<U>{}
	for _, v := range l.items { out.Push(f(v)) }    // ranging over an owned slice moves
	return out
}
#
# func main() {
# 	l := List<int>{}
# 	l.Push(1)
# 	l.Push(2)
# 	fmt.Println(Map(l, func(x int) int { return x * 2 }).items)
# }
```

## Finding the type arguments

A call rarely names the type arguments. The compiler finds them:

1. **From the arguments.** In `Map(l, func(x int) int { return x * 2 })`, `l` is a `List<int>`, so `T` is `int`. The function literal returns an `int`, so `U` is too.
2. **From the type the result is wanted as**, when the arguments do not say. So `var e List<int> = Empty()` works.
3. **Written after the name** otherwise, all of them or the first few: `Empty<int>()`.

When none of these gives one, the compiler names the one it could not find:

```snello compile_fail title="empty.snello"
# package main
#
# struct List<T> {
# 	items []T
# }
#
# func Empty<T>() List<T> { return List<T>{} }
#
# func main() {
e := Empty()                          // ERROR "cannot infer the type parameter T of Empty: give it, Empty<...>"
# 	_ = e
# }
```

A literal waits for the other arguments before it takes a type. So with `xs` a `[]f64`, the `1` in `Put(1, mut xs)` is an `f64`.

A struct literal finds its type arguments the same way, from its context and then its fields: `Pair{a: 1, b: "x"}` is a `Pair<int, string>`.

## Moves and borrows

A generic call moves and lends as any call does:

- `Map` takes its list by value, so the list is gone after the call.
- `Filter(l, keep)` with `keep func(ref T) bool` lends each element to `keep`.
- A function returning a borrow follows the same rule as any other. `First<T>(xs ref []T) ref T?` returns a borrow of `xs`, and `xs` stays lent while the result is used.

## Methods with type parameters

A method may have type parameters of its own, after its receiver's, whether its type is generic or not:

```snello ignore
func (l ref List<T>) Conv<U>(f func(ref T) U) List<U>
```

`l.Conv(func(x ref int) string { ... })` finds `U` from the function literal, as a call of `Map` does.

A generic function or method cannot be used as a value without being called. It is not one function until its type arguments are known.
