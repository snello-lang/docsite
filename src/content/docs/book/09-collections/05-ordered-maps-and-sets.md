---
title: "9.5. Ordered maps and sets"
description: "btree.Map<K, V> and btree.Set<T> keep their keys in order, least first: how to make them, walk them in order and what a lookup costs."
---
A `map[K]V` finds a key in constant time, and keeps its entries in the order they were inserted. When the keys themselves must stay in order, least first, use `btree.Map<K, V>` and `btree.Set<T>`, for a `K` or `T` that is `Ord`:

- A range over either walks the keys in the order of their `Cmp`.
- `First` and `Last` read the ends, and `PopFirst` and `PopLast` take them.
- `Range(from, to)` and `From(key)` walk from a given key.

The price is `O(log n)` comparisons per lookup instead of one hash, which for a million keys is about twenty.

```snello title="ranks.snello"
# package main
#
# import (
# 	"btree"
# 	"fmt"
# )
#
# func main() {
ranks := btree.New<string, int>()
ranks.Insert("pear".Clone(), 3)
ranks.Insert("apple".Clone(), 1)
if old := ranks.Insert("pear".Clone(), 30) { fmt.Println(old) }           // Some(3): the key was there
for name, rank := range ref ranks { fmt.Println(name, rank) }             // apple 1, then pear 30
for name, rank := range ranks.Range("b", "q") { fmt.Println(name, rank) } // from b up to but not q
first := ranks.First() ?? return                                          // (ref "apple", ref 1)
# }
```

```text
3
apple 1
pear 30
pear 30
```

`Insert` returns the value a key had, or `None` when the key is new. `Get`, `GetMut`, `Contains` and `Remove` are the hash map's, each `O(log n)`.

A map has no zero value, since it frees its nodes when it goes. One comes from `btree.New<K, V>()`, and a set from `btree.NewSet<T>()`. A map prints as `map[apple:1 pear:30]`, in key order.

A `btree.Set<T>` is the same over values alone. `Insert` reports whether the value was new, and `Remove` whether it was there. It prints as `set[1 3 5]`.

Both are B-trees. A node is one block of up to fifteen keys, and every leaf is at the same depth. A lookup scans each node's keys on the way down, the last key first, so keys that arrive in order pass each node in one comparison. A change moves no node but the one that splits or merges. [The packages](/book/14-standard-library/02-the-packages/) names what each operation costs.
