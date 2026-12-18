---
title: "9.4. Deques and sets"
description: "deque.Deque<T>, a queue with two ends, and set.Set<T>, which holds each value once: making them, their methods, set algebra and walking them."
---
Two collections of the standard library stand beside the slice and the map: the deque and the set. A deque prints as `deque[a b c]`, and a set as `set[a b c]`.

## Deques

A `deque.Deque<T>` is a queue with two ends:

- `PushBack` and `PopFront` make a queue.
- `PushBack` and `PopBack` make a stack.
- `Front`, `Back` and `Get` read without removing.

Each takes constant time, a push amortized over the doubling of the buffer, since the elements lie in a ring over one buffer. A slice used as a queue moves every remaining element down on each `Remove(0)`.

A deque has no zero value, since it frees its buffer when it goes. One comes from `deque.New<T>()`, or from `deque.WithCapacity<T>(n)`, which gives `None` for a room no memory could hold: `deque.WithCapacity<int>(100) ?? deque.New<int>()`.

The middle is reached too:

- `d.Insert(i, v)` and `d.Remove(i)` move the shorter side of the ring, at most half the elements, where a slice moves everything after `i`. An `i` past either end clamps for `Insert`, and gives `None` for `Remove`.
- `d.Rotate(n)` turns the deque `n` places toward the back, the last `n` elements coming round to the front; a negative `n` turns it the other way. It moves the fewer elements, and a full ring moves none.
- `d.Truncate(n)` keeps the first `n`.
- `d.Retain(predicate)` drops the elements `predicate` refuses, in one pass.
- `d.Extend(mut it)` adds an iterator's items at the back.
- `deque.Contains(ref d, ref v)` and `deque.Index(ref d, ref v)` find an element by `Eq`. They are functions, since they ask more of `T` than the type does.

A range over the deque lent `mut` changes the elements in place: `for v := range mut d { *v *= 2 }`.

```snello title="queue.snello"
# package main
#
# import (
# 	"deque"
# 	"fmt"
# )
#
# type NodeID int
#
# func visit(n NodeID) {
# 	fmt.Println("visit", n)
# }
#
# func main() {
# 	start := NodeID(1)
queue := deque.New<NodeID>()
queue.PushBack(start)
for {
	n := queue.PopFront() ?? break
	visit(n)
}
# }
```

## Sets

A `set.Set<T>` holds each value once, for a `T` that is `Eq` and `Hash` as a map's key is.

- `Insert` adds a value and reports whether it was new.
- `Contains` asks whether a value is there.
- `Remove` takes one out and reports whether it was there.
- `set.From(xs)` makes one from a slice.
- `set.FromIter(mut it)` and `s.Extend(mut it)` take the items of an iterator of owned values.
- `s.Retain(predicate)` drops the values `predicate` refuses.

A set is a map of the values to nothing, as Go writes `map[T]struct{}`, so it costs what the map costs.

```snello title="seen.snello"
# package main
#
# import (
# 	"fmt"
# 	"set"
# )
#
# func main() {
# 	words := []string{"to".Clone(), "be".Clone(), "to".Clone()}
seen := set.New<string>()
for _, w := range ref words {
	if !seen.Insert(w.Clone()) {
		fmt.Println("again:", w)
	}
}
# }
```

The algebra changes a set in place by another set. It takes the other set and uses it up, moving the values and copying nothing:

| Method | Leaves in `a` |
|---|---|
| `a.Union(b)` | `a`'s values and `b`'s |
| `a.Intersection(b)` | only the values `b` holds too |
| `a.Difference(b)` | `a`'s values without those `b` holds |
| `a.SymmetricDifference(b)` | the values held by exactly one of the two |

After the call, `b` is gone. To keep it, give a copy, `a.Union(set.Clone(ref b))`, so the one copy a program pays is written where it is paid.

`a.IsSubset(ref b)`, `a.IsSuperset(ref b)` and `a.IsDisjoint(ref b)` compare two sets and change neither. A walk over what two sets share is a loop: `for v := range b.Iter() { if a.Contains(v) { ... } }`.

## Walking a deque or a set

Both are walked with `range` over the collection lent, which lends each element for the loop:

- `for v := range ref d` walks a deque from front to back.
- `for v := range ref s` walks a set in the order the values were inserted.

A walk over a collection is a value with a `Next` method ([Control flow](/book/03-basics/07-control-flow/)). The collection's `Iter` gives it, and `range ref` calls `Iter` for you, as `range mut` calls `IterMut` where the type has one. Write `d.Iter()` out when adapters follow it: `d.Iter().Filter(f)`.

The loop holds the collection lent until it ends, so the body reads it and cannot change it.
