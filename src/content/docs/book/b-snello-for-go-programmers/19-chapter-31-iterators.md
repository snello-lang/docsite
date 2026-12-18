---
title: "B.19. Chapter 31: Iterators"
description: "How Snello's pull iterators compare with Go's iter.Seq: a Next method, adapters in the standard library, and a collection kept unchanged while it is walked."
---
This page maps [Iterators](/book/31-iterators/) onto Go.

| In Go | In Snello |
|---|---|
| `iter.Seq[V]`, a function that calls the loop's body back with each item | `iter.Iterator<T>`, a value the loop pulls items from with `Next`. `range` takes any value whose type has `Next`, whether or not it lists the trait ([The trait](/book/31-iterators/01-the-trait/)) |
| No adapters in the standard library: a filter or a map is a loop, or a helper of your own | `Map`, `Filter`, `Take`, `Skip`, `Enumerate`, `Zip` and `Chain`, and the consumers `Count`, `Fold`, `Any`, `All`, `Find` and `Collect`, as default methods of the trait ([Adapters and consumers](/book/31-iterators/02-adapters-and-consumers/)) |
| `maps.All(m)`, `slices.Values(s)` | `range` over the map or the slice itself, with no adapter to chain. `d.Iter()`, `s.Iter()` and `a.Iter()` are the iterators of a deque, a set and an arena |
| An iterator over a collection that changes while it runs sees whatever the change leaves | The collection cannot change while an iterator over it, or an adapter over that, is alive: the checker refuses it |
| A generic type argument may be anything, a pointer into a collection included, which the collector keeps alive | A type argument may hold a borrow, and the instance holds it. The checker keeps the collection alive and unchanged for as long as the instance lives ([Over borrowed items](/book/31-iterators/04-over-borrowed-items/)) |
