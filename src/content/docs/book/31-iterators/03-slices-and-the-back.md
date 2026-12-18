---
title: "31.3. Slices, and the back"
description: "A loop ranges over a slice directly, so a slice makes no iterator of its own; iter.Over(ref xs) gives one for the adapters, an iter.Slice<T> lending each…"
---
A loop ranges over a slice directly, so a slice makes no iterator of its own; `iter.Over(ref xs)` gives one for the adapters, an `iter.Slice<T>` lending each element:

```snello ignore
evens := iter.Over(ref xs).Filter(isEven).Count()
```

A slice's iterator and a deque's give their items from the back as well: both list `iter.DoubleEnded<T>`, a trait over `Iterator<T>` with one more method, `NextBack() T?`, the last item not yet given, so `Next` and `NextBack` meet in the middle and neither gives an item the other has. `Rev` turns such an iterator round:

```snello ignore
for x := range iter.Over(ref xs).Rev() { ... }        // the last element first
last3 := d.Iter().Rev().Take(3).Collect()             // the deque's last three, last first
```

A `Rev` is double-ended too, so `Rev().Rev()` is the original. An adapter over a double-ended iterator is an `Iterator` and no more, since a type lists its traits once and cannot be double-ended only when what it wraps is; so the items are turned round first and adapted after, `iter.Over(ref xs).Rev().Map(f)`.
