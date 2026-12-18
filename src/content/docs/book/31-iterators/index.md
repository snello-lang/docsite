---
title: "31. Iterators"
description: "Iterators in Snello: the iter.Iterator trait, adapters and consumers, iterators over borrowed items, writing your own, and what a chain costs."
---
An iterator is a value a loop pulls items from, one at a time. A collection makes one over its items. An adapter wraps an iterator in another that changes what it gives. A consumer pulls every item and gives one answer:

```snello
# package main
#
# import (
# 	"deque"
# 	"fmt"
# )
#
# func isEven(x ref int) bool { return *x % 2 == 0 }
#
# func square(x ref int) int { return *x * *x }
#
# func add(total int, x ref int) int { return total + *x }
#
# func main() {
d := deque.New<int>()
for i := 0; i < 10; i++ { d.PushBack(i) }

squares := d.Iter().Filter(isEven).Map(square).Collect()   // [0 4 16 36 64]
for i, x := range d.Iter().Enumerate() { fmt.Println(i, x) }
total := d.Iter().Fold(0, add)
# 	fmt.Println(squares)
# 	fmt.Println(total)
# }
```

The iterator over the deque lends its elements and holds the deque's borrow, and so does every adapter over it. The deque cannot change while the chain is alive, and is free again after the chain's last use. You write nothing for this, and nothing is checked when the program runs.

This chapter shows the `iter.Iterator` trait, the adapters and consumers it gives, iterating over a slice and from the back, what the checker allows over borrowed items, how to write an iterator and a generic function over one, and what a chain costs. By its end you can build a chain over any collection and write an iterator of your own. The library is [`iter.snello`](https://github.com/snello-lang/snello/blob/main/std/iter/iter.snello).

The reasoning behind iterators is in the `iter` package of the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md).
