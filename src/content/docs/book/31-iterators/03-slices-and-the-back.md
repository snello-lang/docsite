---
title: "31.3. Slices, and the back"
description: "iter.Over gives a slice an iterator for the adapters, and Rev walks a slice's or a deque's iterator from the back."
---
A loop ranges over a slice directly, so a slice makes no iterator of its own. `iter.Over(ref xs)` gives one for the adapters, an `iter.Slice<T>` that lends each element:

```snello title="over.snello"
# package main
#
# import (
# 	"fmt"
# 	"iter"
# )
#
# func isEven(x ref int) bool { return *x % 2 == 0 }
#
# func main() {
# 	xs := []int{1, 2, 3, 4, 5, 6}
evens := iter.Over(ref xs).Filter(isEven).Count()
# 	fmt.Println(evens)
# }
```

A slice's iterator and a deque's also give their items from the back. Both list `iter.DoubleEnded<T>`, a trait over `Iterator<T>` with one more method, `NextBack() T?`, which gives the last item not yet given. `Next` and `NextBack` meet in the middle, and neither gives an item the other has given. `Rev` turns such an iterator round:

```snello title="rev.snello"
# package main
#
# import (
# 	"deque"
# 	"fmt"
# 	"iter"
# )
#
# func main() {
# 	xs := []int{1, 2, 3}
# 	d := deque.New<int>()
# 	for i := 0; i < 5; i++ {
# 		d.PushBack(i)
# 	}
for x := range iter.Over(ref xs).Rev() { fmt.Println(x) }        // the last element first
last3 := d.Iter().Rev().Take(3).Collect()             // the deque's last three, last first
# 	fmt.Println(last3)
# }
```

```text
3
2
1
[4 3 2]
```

A `Rev` is double-ended too, so `Rev().Rev()` is the original.

An adapter over a double-ended iterator is an `Iterator` and no more. A type lists its traits once, so it cannot be double-ended only when what it wraps is. Turn the items round first and adapt them after: `iter.Over(ref xs).Rev().Map(f)`.
