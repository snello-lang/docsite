---
title: "48.7. Slots that own their values: buffer.Fixed"
description: "buffer.Fixed<T, N> holds N slots of owned values in place, each empty or full, and drops what it holds when it is dropped."
---
A container whose items are owned values, strings or structs that own memory, cannot fill its unused slots with copies. `buffer.Fixed<T, N>` holds `N` slots of `T` in place, each empty or full.

- **Its operations** are those of `buffer.Buffer<T>` (see [Building a container](/book/09-collections/06-building-a-container/)): `Insert`, `Take`, `Get`, `GetMut`, `f[i]`, `Remove`, `Move`, `MoveFrom` and `Full`.
- **Its zero value** is `N` empty slots.
- **When it is dropped,** it drops what its full slots hold.

```snello
# package main
#
# import "buffer"
#
struct Queue<T, N: int> {
	slots buffer.Fixed<T, N>
	head  int
}

func (q mut Queue<T, N>) Push(v T) T? {
	return q.slots.Insert((q.head+q.slots.Count())%N, v)   // the value back when full
}

func (q mut Queue<T, N>) Pop() T? {
	v := q.slots.Take(q.head)?
	q.head = (q.head + 1) % N
	return Some(v)
}
#
# func main() {
# 	q := Queue<string, 2>{}
# 	_ = q.Push("a".Clone())
# 	_ = q.Pop()
# }
```

Each slot of a `Fixed` is a `T?`, so it costs the option's tag beside the value:

| Slot of | Size | A bare value |
|---|---|---|
| `int` | 16 bytes | 8 bytes |
| `string` | 32 bytes | 24 bytes |
| a pointer, or a borrow of anything but a string or a slice | nothing extra, since its `None` is null | |

Its values are not side by side as a slice. Choose by what the container holds:

| Items | Use |
|---|---|
| `Copy` values, wanted as a slice | `[N]T` from `make([N]T, v)` and a count, as `Stack` in [Arrays of a length parameter's length](/book/48-lengths-as-parameters/05-arrays-of-a-length-parameters-length/) does |
| owned values, held in place | `buffer.Fixed<T, N>` |
| owned values, wanted as a slice | `buffer.Buffer<T>`, allocated once (see [Building a container](/book/09-collections/06-building-a-container/)) |
