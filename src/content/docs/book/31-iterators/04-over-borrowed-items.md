---
title: "31.4. Over borrowed items"
description: "How the checker follows the borrow an iterator of borrowed items holds through every adapter and consumer, and what it refuses."
---
An iterator that lends its items, an `iter.Iterator<ref T>`, holds the borrow of what it walks. The checker follows that borrow through every adapter and every consumer:

```snello compile_fail title="evens.snello"
# package main
#
# import (
# 	"deque"
# 	"fmt"
# )
#
# func isEven(x ref int) bool { return *x % 2 == 0 }
#
# func main() {
# 	d := deque.New<int>()
# 	d.PushBack(1)
evens := d.Iter().Filter(isEven)
d.PushBack(2)              // ERROR "d cannot change while evens borrows it"
fmt.Println(evens.Count())
# }
```

An item borrows what the iterator borrows, not the iterator. So you can hold one item while you pull the next, and the iterator may be replaced or dropped while its items live on:

```snello title="items.snello"
# package main
#
# import (
# 	"deque"
# 	"fmt"
# )
#
# func main() {
# 	d := deque.New<int>()
# 	d.PushBack(1)
# 	d.PushBack(2)
it := d.Iter()
a := it.Next()
b := it.Next()         // fine: a borrows d, not it
fmt.Println(a, b)
# }
```

```text
Some(1) Some(2)
```

This holds for every iterator that lists the trait, since listing it promises that `Next` gives only what the iterator borrows, as [Writing an iterator](/book/31-iterators/05-writing-an-iterator/) shows. It holds for what the call's arguments hold too, and wherever the iterator is: a variable, a field, a temporary, or behind a `mut` borrow, `func pair(it mut iter.Slice<int>)`.

A type with a `Next` method that lists no trait ties its items to itself, as any method's result borrows its receiver. Over such a type `w`, the same two lines are refused: `w cannot change while a borrows it`.

Over borrowed items, you cannot write a `Reduce` whose combiner returns one of two borrows: a function with two borrowed parameters that returns a borrow has no one source for it. So `Reduce` follows a `Map` to owned items. `MinBy` and `MaxBy` choose between borrowed items inside the library.

An item outlives nothing it borrows. `Collect` over borrowed items gives a slice of the borrows. The slice holds the deque as the iterator did, and lets it go after the slice's last use:

```snello title="collect.snello"
# package main
#
# import (
# 	"deque"
# 	"fmt"
# )
#
# func main() {
# 	d := deque.New<int>()
# 	for i := 0; i < 10; i++ {
# 		d.PushBack(i)
# 	}
xs := d.Iter().Skip(7).Collect()   // the borrows of the last three elements
fmt.Println(xs)
d.PushBack(10)                     // fine: xs is not used after this
# }
```

```text
[7 8 9]
```

## The rules that keep it safe

The rules are those of [Borrows](/book/06-borrows/), with nothing new to write:

- **An iterator over a borrow is a borrow.** It cannot go into a channel or a pointer, be sent, be spawned or become a trait value, and is returned only as a borrow is. `chan iter.Take<deque.Iter<int>, ref int>` is refused: `a channel cannot carry iter.Take<deque.Iter<int>, ref int>, which holds a borrow`. A slice or a map of adapters is a borrow of what each adapter borrows, as [Slices of borrows](/book/06-borrows/11-slices-of-borrows/) says. A struct with an adapter in a field holds the borrow too, as a struct with a `ref` field does.
- **A function returns a chain only over what it was given.** `func evens(d ref deque.Deque<int>) iter.Filter<deque.Iter<int>, ref int>` returns `d.Iter().Filter(isEven)`, tied to `d`. If `evens` makes the deque itself, the same chain is refused: `d ends with evens, so a borrow of it cannot be returned`.
- **A closure given to an adapter borrows nothing.** An adapter keeps its function, and a closure that borrows cannot be passed to a function that keeps it, as [Passing a closure to a function](/book/06-borrows/10-structs-and-closures-that-hold-a-borrow/#passing-a-closure-to-a-function) says. So a test that reads a local string, or a closure that adds into a local, is refused: `closure captures n by borrow, and Map keeps it after the call`. A closure that captures copies, such as a number it reads, goes anywhere. A test that needs a string it would borrow is written in the loop's body instead: `for x := range d.Iter() { if *x == target { ... } }`.

`Filter`, `Any`, `All` and `Find` lend each item to their test, and a borrow of a borrow is a borrow of its target. So over borrowed items the test is the one you write over owned ones: `func(x ref int) bool { return *x % 2 == 0 }`.
