---
title: "31.6. Generic functions over iterators"
description: "A generic function over an iterator of borrowed items, and how the checker follows a borrow that a type argument holds."
---
A bound may name an iterator of borrowed items:

```snello title="sum.snello"
# package main
#
# import (
# 	"deque"
# 	"fmt"
# 	"iter"
# )
#
func sum<I: iter.Iterator<ref int>>(it mut I) int {
	total := 0
	for {
		x := it.Next() ?? break
		total += *x
	}
	return total
}

# func main() {
# 	d := deque.New<int>()
# 	for i := 1; i <= 4; i++ {
# 		d.PushBack(i)
# 	}
it := d.Iter()
fmt.Println(sum(mut it))
# }
```

```text
10
```

A type argument may hold a borrow: `ref int` here, and `deque.Iter<int>` for `I`. A generic function or type is checked once, whatever its arguments are, so the checker follows the borrow from outside:

- **What a generic call returns holds what its arguments hold.** `id(View{s: ref t})` holds `t`, and is refused where `t` goes first. A generic function cannot make a value of its type parameter out of nothing, so every such value it returns came from its arguments.
- **A `mut` argument takes what the others hold.** With `func (b mut Bag<T>) Add(x T)`, `b.Add(ref t)` makes `b` hold `t`. Using `b` after `t` is gone is refused: `t is dropped before b, which borrows it`.
- **A generic body hides no borrow.** Some generic functions take no type argument that holds a borrow:
  - one that puts a value of its type parameter in a trait value or a closure: `hide's T cannot hold View`, and the compiler says why, `it holds a borrow, which hide hides in a trait value`, with the line and column where it does;
  - one that passes its parameter on to such a function;
  - one that lends a function it is given a value of its own, for the type that function makes: `last's K cannot hold ref string`, because `it holds a borrow, which last may make of something that ends first`, again with the place;
  - one that matches on its type parameter, as [Which type: match T](/book/24-reflection/02-which-type-match-t/) shows.
- **Owned data the checker cannot see into holds no borrow.** An instance that would keep its argument in a channel or a pointer is refused: `a pointer cannot hold View, which holds a borrow`. So `deque.Deque<ref T>` and `rc.Rc<ref T>` are refused. A collection of borrows is one of these:
  - a slice, the one `Collect` gives, which holds what the iterator held, or one a program builds, `[]ref int{}`;
  - a map, `map[ref string]int{}`;
  - a set, `set.Set<ref string>`.

  [Slices of borrows](/book/06-borrows/11-slices-of-borrows/) and [Maps of borrows](/book/06-borrows/12-maps-of-borrows/) have the rules.
