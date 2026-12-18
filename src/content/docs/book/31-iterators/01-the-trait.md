---
title: "31.1. The trait"
description: "The iter.Iterator<T> trait asks for one method, Next, and gives every type that lists it the adapters and consumers."
---
`iter.Iterator<T>` asks for one method:

```snello ignore
trait Iterator<T> {
	func (it mut Self) Next() T?
	// the adapters and consumers below, each a default method
}
```

`Next` gives the next item, or `None` once there are no more. A type that lists the trait writes `Next` and gets everything else:

```snello
# package main
#
# import (
# 	"fmt"
# 	"iter"
# )
#
# func isEven(x ref int) bool { return *x % 2 == 0 }
#
struct Count impl iter.Iterator<int> { next, end int }

func (c mut Count) Next() int? {
	if c.next >= c.end { return None }
	c.next++
	return Some(c.next - 1)
}

# func main() {
evens := Count{0, 10}.Filter(isEven).Collect()   // [0 2 4 6 8]
# 	fmt.Println(evens)
# }
```

```text
[0 2 4 6 8]
```

`range` takes any value with a `Next` method, by its shape, so a type need not list the trait to be ranged over. A collection is ranged over through its iterators:

- `range ref d` ranges through `d.Iter()`;
- `range mut d` ranges through `d.IterMut()`, where the collection has one.

Listing the trait gives the type the adapters, and lets a generic function take it by a bound, as [Generic functions over iterators](/book/31-iterators/06-generic-functions-over-iterators/) shows.

Every iterator of the standard library lists it:

| Iterator | Type |
|---|---|
| `d.Iter()` of a deque | `iter.Iterator<ref T>` |
| `s.Iter()` of a set | `iter.Iterator<ref T>` |
| `a.Iter()` of an arena | `iter.Iterator<(arena.Index<T>, ref T)>` |
| `doc.Elements(n)` of a JSON document | an iterator of nodes |
| `doc.Members(n)` of a JSON document | an iterator of members |
