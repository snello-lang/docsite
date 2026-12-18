---
title: "31.4. Over borrowed items"
description: "An iterator that lends its items, an iter.Iterator<ref T>, holds the borrow of what it walks, and the checker follows that borrow through every adapter and…"
---
An iterator that lends its items, an `iter.Iterator<ref T>`, holds the borrow of what it walks, and the checker follows that borrow through every adapter and every consumer:

```snello ignore
evens := d.Iter().Filter(isEven)
d.PushBack(2)              // ERROR "d cannot change while evens borrows it"
fmt.Println(evens.Count())
```

An item borrows what the iterator borrows, not the iterator, so one item is held while the next is pulled, and the iterator may be replaced or dropped under its items:

```snello ignore
it := d.Iter()
a := it.Next()
b := it.Next()         // fine: a borrows d, not it
fmt.Println(a, b)
```

That holds for every iterator that lists the trait, since listing it promises that `Next` gives only what the iterator borrows (below), and for what the call's arguments hold too. It holds where the iterator is a variable, a field or a temporary of the function; through a `mut` borrow of an iterator, `func pair(it mut iter.Slice<int>)`, the checker is conservative, and the two lines are refused as before. A type with `Next` that lists no trait ties its items to itself, as any method's result borrows its receiver, so the same two lines over it are refused: `w cannot change while a borrows it`. Over borrowed items, a `Reduce` whose combiner returns one of two borrows cannot be written, a function with two borrowed parameters returning a borrow having no one source, so `Reduce` follows a `Map` to owned items; `MinBy` and `MaxBy` choose between items inside the library.

An item outlives nothing it borrows. `Collect` over borrowed items gives a slice of the borrows, which holds the deque as the iterator did, and lets it go after its own last use:

```snello ignore
xs := d.Iter().Skip(7).Collect()   // the borrows of the last three elements
fmt.Println(xs)
d.PushBack(10)                     // fine: xs is not used after this
```

The rules that keep this safe are chapter 6's, with nothing new to write:

- **An iterator over a borrow is a borrow.** It cannot go into a channel or a pointer, be sent, be spawned or become a trait value, and is returned only as a borrow is. `chan iter.Take<deque.Iter<int>, ref int>` is refused: `a channel cannot carry iter.Take<deque.Iter<int>, ref int>: it holds a borrow`; a slice or a map of adapters is a borrow of what each borrows (chapter 6). A struct with an adapter in a field holds the borrow too, as a struct with a `ref` field does.
- **A function returns a chain only over what it was given.** `func evens(d ref deque.Deque<int>) iter.Filter<deque.Iter<int>, ref int>` returns `d.Iter().Filter(isEven)`, tied to `d`; the same chain over a deque the function made is refused, `d ends with ..., so a borrow of it cannot be returned`.
- **A closure given to an adapter borrows nothing.** An adapter keeps its function, and a closure that borrows cannot be passed to a function that keeps it (chapter 6), so a test that reads a local string, or a closure that adds into a local, is refused: `closure captures n by borrow and cannot be passed to Map, which keeps f`. A closure that captures copies, a number it reads, goes anywhere; a test that needs a string it would borrow is written in the loop's body instead, `for x := range d.Iter() { if *x == target { ... } }`.

`Filter`, `Any`, `All` and `Find` lend each item to their test, and a borrow of a borrow is a borrow of its target, so over borrowed items the test is the one written over owned ones, `func(x ref int) bool { return *x % 2 == 0 }`.
