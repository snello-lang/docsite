---
title: "31.5. Writing an iterator"
description: "How to write an iterator over a collection: it holds a ref borrow of the collection and gives only what it borrows."
---
An iterator over a collection holds a `ref` borrow of it and gives what it borrows. This one walks a `Deque<T>` from both ends:

```snello title="iter.snello"
# package main
#
# import (
# 	"fmt"
# 	"iter"
# )
#
# struct Deque<T> {
# 	items []T
# }
#
# func (d ref Deque<T>) Get(i int) ref T? {
# 	if i < 0 || i >= len(d.items) { return None }
# 	return Some(ref d.items[i])
# }
#
struct Iter<T> impl iter.Iterator<ref T>, iter.DoubleEnded<ref T> {
	d   ref Deque<T>
	i   int   // the element Next gives
	end int   // one past the element NextBack gives
}

func (it mut Iter<T>) Next() ref T? {
	if it.i >= it.end { return None }
	it.i++
	return it.d.Get(it.i - 1)
}

func (it mut Iter<T>) NextBack() ref T? {
	if it.end <= it.i { return None }
	it.end--
	return it.d.Get(it.end)
}
#
# func main() {
# 	d := Deque<int>{items: []int{1, 2, 3}}
# 	it := Iter<int>{d: ref d, i: 0, end: 3}
# 	fmt.Println(it.Rev().Collect())
# }
```

An item borrows what the iterator borrows, never the iterator itself. A loop holds an item while it asks for the next one, and a consumer holds them all. The checker holds an implementation to that. In return, it reads a call's result out of what the receiver holds rather than lending the receiver, which is what lets two items be held at once, as [Over borrowed items](/book/31-iterators/04-over-borrowed-items/) shows.

So two kinds of iterator are refused:

- one that gives a borrow of a field it owns;
- one that gives what it reaches through a `mut` borrow, which the next call could change or free.

```snello compile_fail title="own.snello"
# package main
#
# import (
# 	"iter"
# )
#
struct Own impl iter.Iterator<ref int> { n int }

func (o mut Own) Next() ref int? {
	return Some(ref o.n)   // ERROR "cannot return a borrow of o.n"
}
#
# func main() {}
```

The compiler says why: `o owns it, and Iterator<ref int>.Next returns only what o borrows`.

The same holds of any method a trait declares with a result that borrows nothing of its own, such as `Next() T?`, or a function of the type, `func Of(s ref string) Self`. An implementation returns only what is held behind `ref` borrows by its receiver, and by the parameters the trait declares with `Self` or with the trait's type parameters.
