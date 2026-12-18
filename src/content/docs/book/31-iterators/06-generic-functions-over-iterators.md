---
title: "31.6. Generic functions over iterators"
description: "A bound may name an iterator of borrowed items:"
---
A bound may name an iterator of borrowed items:

```snello ignore
func sum<I: iter.Iterator<ref int>>(it mut I) int {
	total := 0
	for {
		x := it.Next() ?? break
		total += *x
	}
	return total
}

it := d.Iter()
fmt.Println(sum(mut it))
```

A type argument may hold a borrow, `ref int` here and `deque.Iter<int>` for `I`, and a generic function or type is checked once whatever its arguments are, so the checker follows the borrow from outside:

- **What a generic call returns holds what its arguments hold.** `id(View{s: ref t})` holds `t`, and is refused where `t` goes first. A generic function cannot make a value of its type parameter out of nothing, so every such value it returns came from its arguments.
- **A `mut` argument takes what the others hold.** With `func (b mut Bag<T>) Add(x T)`, `b.Add(ref t)` makes `b` hold `t`, and `b` used after `t` is gone is refused: `t is dropped before b, which borrows it`.
- **A generic body hides no borrow.** A function that puts a value of its type parameter in a trait value or a closure takes no type argument that holds a borrow, `hide's T cannot hold View: it holds a borrow, which hide hides in a trait value at 30:50`, nor does one that passes its parameter on to such a function, nor one that lends a function it is given a value of its own, for the type that function makes, `last's K cannot hold ref string: it holds a borrow, which last may make of something that ends first`; nor a function that matches on its type parameter (chapter 24).
- **Owned data the checker cannot see into holds no borrow.** An instance that would keep its argument in a channel or a pointer is refused, `a pointer cannot hold View: it holds a borrow`, so `deque.Deque<ref T>` and `rc.Rc<ref T>` are refused. A collection of borrows is a slice, the one `Collect` gives, which holds what the iterator held, or one a program builds, `[]ref int{}`, a map, `map[ref string]int{}`, or a set, `set.Set<ref string>` (chapter 6).
