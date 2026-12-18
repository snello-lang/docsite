---
title: "9.3. Maps"
description: "How to make a map, store and read entries, use its methods, choose a key type, range over it in insertion order, and use the maps package."
---
A map holds one value per key. A map literal lists its entries, or none. `make(map[K]V)` is the same as the empty literal:

```snello title="maps.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
kv := map[string]string{}
counts := map[string]int{}
# 	fmt.Println(kv, counts)
# }
```

`m[k] = v` stores a value, making the entry when the key is new, and `m[k]` reads one. Reading a key that is not there gives the value type's zero value and leaves the map unchanged. So `counts[w] += 1` counts a word whether or not it was seen before.

Some values have no zero value ([Which types have a zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/)). For them, reading `m[k]` and writing part of it, `m[k].f = v`, are refused. `m.Get(k)` and `m.GetMut(k)` say whether the key is there, and `m[k] = v` stores a whole value.

`len(m)` is the number of entries.

## Methods

The methods say what happens to the entry:

| Method | What it does |
|---|---|
| `m.Get(k)` | The value as a borrow, `ref V?`: `None` when the key is absent |
| `m.GetMut(k)` | The same as a `mut V?`, to change the value in place |
| `m.Insert(k, v)` | Stores `v` under `k`, replacing what was there |
| `m.GetOrInsert(k, v)` | The value under `k` as a `mut V`, storing `v` first when the key is absent; one lookup either way, and `k` and `v` are dropped when the key is there |
| `m.Remove(k)` | Takes the entry out and returns its value as `V?` |
| `m.Contains(k)` | Whether the key is there |
| `m.Retain(predicate)` | Calls `predicate(ref k, mut v)` once per entry, in order, and drops every entry it returns false for; a kept value may be changed |
| `m.Clone()` | A new map with a clone of every entry; its keys and values must be `Clone` |

`GetOrInsert` is the counter's method when `m[k] += 1` will not do, for a value with no zero value or one to build only once: `*groups.GetOrInsert(key, 0) += 1`.

`Get` and `GetMut` answer with an optional because the entry may be absent. A configuration loader relies on that:

```snello title="missing.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# enum ConfigError {
# 	Missing(key string)
# }
#
# func lookup(kv ref map[string]string, key string) Result<string, ConfigError> {
text := kv.Get(ref key) ?? return Err(Missing(key))
# 	return Ok(text.Clone())
# }
#
# func main() {
# 	kv := map[string]string{}
# 	kv.Insert("name".Clone(), "Ada".Clone())
# 	fmt.Println(lookup(ref kv, "name".Clone()))
# 	fmt.Println(lookup(ref kv, "port".Clone()))
# }
```

## Keys

A key is any type that is `Eq` and `Hash` ([The standard traits](/book/11-traits/11-the-standard-traits/)):

- numbers, strings, booleans, and enums and tuples of those, by their structure;
- an owned pointer and a `ref`, by what they point at;
- a struct that lists `Hash`.

A slice, a map or a trait value cannot be a key, and the compiler says so at the map type.

A map owns its keys and values, so inserting a borrowed string clones it first: `kv.Insert(k.Trim().Clone(), v.Trim().Clone())`. Where the text outlives the map, there is nothing to clone: a `map[ref string]int` keeps the borrows themselves ([Maps of borrows](/book/06-borrows/12-maps-of-borrows/)).

## Ranging over a map

`for k, v := range m` walks the entries in the order they were inserted. That is also the order a map prints in: `map[one:1 two:2]`.

- Through a `mut` borrow, the values are lent for writing, as slice elements are.
- Ranging over an owned map by value moves each key and value out. That is how `wordfreq`, in [A program](/book/03-basics/01-a-program/), turns its counts into a list to sort.
- A map that holds borrows is lent to the loop instead, and keeps its entries.

Two maps do not compare with `==`, for the same reason two slices do not.

## The `maps` package

The `maps` package walks and fills a map:

- `maps.Keys(ref m)` and `maps.Values(ref m)` walk over the keys or the values alone, lending each in insertion order. They take the [adapters](/book/31-iterators/02-adapters-and-consumers/) of iterators: `maps.Keys(ref ages).Map(clone).Collect()`.
- `maps.Extend(mut m, mut it)` adds the pairs an iterator gives; a key already there takes the new value.
- `maps.FromIter(mut it)` makes a map of them.
