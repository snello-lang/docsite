---
title: "12.2. What a type parameter can do"
description: "What a value of a type parameter can do, how a bound such as T: Copy says more, and what an instance holds when its argument is a borrow."
---
Inside the declaration, a value of type `T` is an owned value the compiler knows nothing else about. It moves when it is passed or assigned, as a `string` does, so a method cannot use it twice:

```snello compile_fail
# package main
#
# struct List<T> {
# 	items []T
# }
#
# func (l mut List<T>) Push(v T) { l.items.Push(v) }
#
func (l mut List<T>) Twice(v T) { l.Push(v); l.Push(v) }   // ERROR "v is used after it was moved"
#
# func main() {}
```

## Bounds

A bound after the parameter's name says more. `T: Copy` promises that every argument is a `Copy` type, so a value of `T` copies instead of moving:

```snello title="copied.snello"
# package main
#
# import "fmt"
#
struct Copied<T: Copy> { v T }
#
# func main() {
# 	c := Copied<int>{v: 1}
# 	d := c
# 	fmt.Println(c.v + d.v)
# }
```

Any trait is a bound, `T: Shape`, and gives a value of `T` the trait's methods. Several are joined with `+`. [Traits as bounds](/book/11-traits/09-traits-as-bounds/) describes bounds and what a call must satisfy.

## What an instance holds

An instance is `Copy` when its fields are, as any struct is: a `Pair<int, bool>` copies, a `List<string>` moves.

A type argument may be a borrow, `List<ref string>`, or a struct that holds one. The instance then holds the borrow, as a struct with a `ref` field does ([Structs and closures that hold a borrow](/book/06-borrows/10-structs-and-closures-that-hold-a-borrow/)). For example:

- `fmt.Fprintln(mut w, ...)` takes a `bufio.Writer`, which borrows the file under it.
- `iter.Map<deque.Iter<int>, ref int, int>` borrows a deque.

The checker follows the borrow through a generic call:

- What a generic call returns holds what its arguments hold.
- An argument it lends `mut` takes what the others hold.
- An instance that would keep a borrow where the checker cannot follow it, in a channel or a pointer, is refused.

[Generic functions over iterators](/book/31-iterators/06-generic-functions-over-iterators/) has the rules.
