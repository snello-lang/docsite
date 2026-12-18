---
title: "31.2. Adapters and consumers"
description: "The adapters that wrap an iterator in another, and the consumers that pull its items and give one answer."
---
An adapter takes the iterator it wraps by value. It gives nothing until something pulls from it, so a chain does no work until a loop or a consumer runs it.

| Adapter | Gives |
|---|---|
| `Map(f func(T) U)` | `f` of each item |
| `Filter(predicate func(ref T) bool)` | the items `predicate` is true of, each lent to `predicate` |
| `Take(n int)` | the first `n` items, or all when there are fewer; none for `n` of 0 or less |
| `Skip(n int)` | the items after the first `n` |
| `Enumerate()` | each item with its index from 0, `(int, T)` |
| `Zip(other)` | the items of both in pairs, `(T, V)`, ending when either ends |
| `Chain(other)` | the items of one, then those of the other, which gives the same type of item |
| `TakeWhile(predicate func(ref T) bool)` | the items from the start while `predicate` is true of them; the first it is false of is pulled and dropped, and nothing after it is pulled |
| `SkipWhile(skip func(ref T) bool)` | the items from the first `skip` is false of, that one included; the rest are not tested |
| `FlatMap(f func(T) J)` | every item of the iterator `f` makes of each item, one iterator after another |

A consumer borrows the iterator `mut` and pulls from it. So `it.Count()` leaves `it` with its owner, and a consumer may also be called on a chain's temporary.

| Consumer | Returns |
|---|---|
| `Count()` | how many items there were |
| `Fold(init, f func(A, T) A)` | `init` combined with each item in turn, `init` for none |
| `Any(test func(ref T) bool)` | whether `test` is true of an item, stopping at the first; false for none |
| `All(test func(ref T) bool)` | whether `test` is true of every item, stopping at the first it is not; true for none |
| `Find(test func(ref T) bool)` | the first item `test` is true of, or `None`, leaving the iterator after it |
| `Collect()` | every item, in a slice, in order |
| `Reduce(f func(T, T) T)` | the items combined in turn by `f`, the first the start; `None` for none |
| `Last()` | the last item, or `None` |
| `MinBy(cmp func(ref T, ref T) Ordering)` | the least item by `cmp`, the first of several; `None` for none |
| `MaxBy(cmp func(ref T, ref T) Ordering)` | the greatest item by `cmp`, the last of several; `None` for none |

Two consumers are functions of the package rather than methods: `iter.Min(mut it)` and `iter.Max(mut it)` give the least and the greatest item. They ask the items to be `Ord`, which a method of the trait cannot ask of its `T`.

A borrow is not a type that implements a trait, so over borrowed items `MinBy` and `MaxBy` do the comparing. The function is the same one you write over owned items, `func(a ref int, b ref int) Ordering { return a.Cmp(b) }`, since a borrow of a borrow is a borrow of its target, as [Passing a borrow on](/book/06-borrows/04-the-rules/#passing-a-borrow-on) says.

The list is short on purpose: each adapter is one more name to learn. A name joins when at least three of Rust's `Iterator`, Swift's `Sequence`, Java's `Stream` and C#'s LINQ have it, and it is more than one line over a method already here. So there is no `Sum`, which is `Fold(0, add)`, and no `ForEach`, which is `range`. Turning borrowed items into owned ones is a `Map`: `d.Iter().Map(func(s ref string) string { return s.Clone() })`.
