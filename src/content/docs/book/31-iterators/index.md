---
title: "31. Iterators"
description: "The design is the section \"A type argument that holds a borrow\" of Syntax conventions, and the iter package of The standard library."
---
The design is the section "A type argument that holds a borrow" of [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md), and the `iter` package of [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md). The library is [`std/iter/iter.snello`](https://github.com/snello-lang/snello/blob/main/std/iter/iter.snello), and its tests are [`std/iter/iter_test.snello`](https://github.com/snello-lang/snello/blob/main/std/iter/iter_test.snello).

An iterator is a value a loop pulls items from, one at a time. A collection makes one over its items, an adapter wraps one in another that changes what it gives, and a consumer pulls every item and gives one answer:

```snello ignore
d := deque.New<int>()
for i := 0; i < 10; i++ { d.PushBack(i) }

squares := d.Iter().Filter(isEven).Map(square).Collect()   // [0 4 16 36 64]
for i, x := range d.Iter().Enumerate() { ... }
total := d.Iter().Fold(0, add)
```

The iterator over the deque lends its elements and holds the deque's borrow, and so does every adapter over it: the deque cannot change while the chain is alive, and is free again after its last use. Nothing is written for this, and nothing is checked when the program runs.
