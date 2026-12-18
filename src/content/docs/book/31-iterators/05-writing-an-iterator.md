---
title: "31.5. Writing an iterator"
description: "An iterator over a collection holds a ref borrow of it and gives what it borrows:"
---
An iterator over a collection holds a `ref` borrow of it and gives what it borrows:

```snello ignore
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
```

An item borrows what the iterator borrows, never the iterator itself: a loop holds an item while it asks for the next one, and a consumer holds them all. The checker holds an implementation to that, and in return reads a call's result out of what the receiver holds rather than lending the receiver, which is what lets two items be held at once (above). So an iterator that gives a borrow of a field it owns is refused, and so is one that gives what it reaches through a `mut` borrow, which the next call could change or free:

```snello ignore
struct Own impl iter.Iterator<ref int> { n int }

func (o mut Own) Next() ref int? {
	return Some(ref o.n)   // ERROR: cannot return a borrow of o.n: o owns it, and Iterator<ref int>.Next returns only what o borrows
}
```

The same holds of any method a trait declares with a result that borrows nothing of its own, `Next() T?` or a function of the type `func Of(s ref string) Self`: an implementation returns only what its receiver and the parameters the trait declares with `Self` or the trait's type parameters hold behind `ref` borrows.
