---
title: "9.6. Building a container"
description: "How to build a container of your own over slots that may be empty, with []T? or buffer.Buffer<T>, and when to use buffer.Fixed<T, N>."
---
A container of your own needs slots that may be empty: a ring that refuses past a size, a slab that hands out numbers, a table that probes for itself. There are two ways to get them:

- A `[]T?` gives one, at the cost of a tag beside every value, up to eight bytes for a small `T`.
- A `buffer.Buffer<T>` gives the same with one bit a slot, kept apart from the values, and checks every reach of a slot by it:

```snello title="buffer.snello"
# package main
#
# import (
# 	"buffer"
# 	"fmt"
# )
#
# func main() {
b := buffer.New<string>(8) ?? return     // eight slots, all empty
_ = b.Insert(3, "a".Clone())            // None: stored; Some(v) gives v back when slot 3 is full
fmt.Println(b[3], b.Count())            // a 1
if v := b.Get(4) { fmt.Println(v) }    // None: slot 4 is empty
name := b.Remove(3)                     // the value out; slot 3 is empty again
# }
```

```text
a 1
```

There are two kinds of reach, as with a slice:

- `Get`, `GetMut`, `Take` and `Insert` answer with an option. They are for a slot the container does not know about, such as a caller's number.
- `b[i]` and `Remove` are for a slot the container's own rules say is full. When that rule is broken, they end the program, as `xs[i]` past a slice's end does.

The other methods:

- `Move` and `MoveFrom` move runs of full slots to empty ones.
- `Grow` makes the buffer longer and keeps every value where it is.
- `Slice(i, n)` lends a run of full slots as a slice, checked once.
- `Full()` walks the full slots in order.

Nothing else is needed. What a slot holds is moved in and out, never copied, and the buffer drops what it still holds when it goes.

A container whose size is fixed where it is used, such as a ring of 64, holds its slots in place with `buffer.Fixed<T, N>` instead, which allocates nothing. [Lengths as parameters](/book/48-lengths-as-parameters/) shows it.

The [containers example](https://github.com/snello-lang/snello/tree/main/examples/containers) writes a bounded queue and a slab this way.

The standard library's own `deque` and `btree` are written over storage of their own, which skips the checks a container that knows its slots never needs. A buffer would cost them a branch on every reach. For a container written outside the library, a buffer is the right tool.
