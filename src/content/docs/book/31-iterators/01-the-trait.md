---
title: "31.1. The trait"
description: "iter.Iterator<T> asks for one method:"
---
`iter.Iterator<T>` asks for one method:

```snello ignore
trait Iterator<T> {
	func (it mut Self) Next() T?
	// the adapters and consumers below, each a default method
}
```

`Next` gives the next item, or `None` once there are no more. A type that lists the trait writes `Next` and gets everything else:

```snello ignore
struct Count impl iter.Iterator<int> { next, end int }

func (c mut Count) Next() int? {
	if c.next >= c.end { return None }
	c.next++
	return Some(c.next - 1)
}

evens := Count{0, 10}.Filter(isEven).Collect()   // [0 2 4 6 8]
```

`range` takes any value with `Next`, by its shape, so a type need not list the trait to be ranged over; a collection lent, `range ref d`, is ranged through its `Iter`, and `range mut d` through its `IterMut` where it has one. Listing it gives the type the adapters, and lets a generic function take it by a bound (below). Every iterator of the library lists it: `d.Iter()` of a deque and `s.Iter()` of a set are `iter.Iterator<ref T>`, `a.Iter()` of an arena is an `iter.Iterator<(arena.Index<T>, ref T)>`, and a JSON document's `doc.Elements(n)` and `doc.Members(n)` are iterators of nodes and of members.
