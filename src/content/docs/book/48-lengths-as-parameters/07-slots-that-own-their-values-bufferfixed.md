---
title: "48.7. Slots that own their values: buffer.Fixed"
description: "A container whose items are owned values, strings or structs that own memory, cannot fill its unused slots with copies."
---
A container whose items are owned values, strings or structs that own memory, cannot fill its unused slots with copies. `buffer.Fixed<T, N>` holds `N` slots of `T` in place, each empty or full, with the operations of `buffer.Buffer<T>` (chapter 9): `Insert`, `Take`, `Get`, `GetMut`, `f[i]`, `Remove`, `Move`, `MoveFrom` and `Full`. Its zero value is `N` empty slots, and it drops what its full slots hold when it is dropped:

```snello ignore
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
```

Each slot of a `Fixed` is a `T?`, so it costs the option's tag beside the value: an `int` slot is 16 bytes where a bare `int` is 8, a `string` slot 32 where a bare one is 24, and a pointer or a borrow nothing extra, since its `None` is null. Its values are not side by side as a slice. Choose by what the container holds:

| Items | Use |
|---|---|
| `Copy` values, wanted as a slice | `[N]T` from `make([N]T, v)` and a count, as `Stack` above |
| owned values, held in place | `buffer.Fixed<T, N>` |
| owned values, wanted as a slice | `buffer.Buffer<T>`, allocated once (chapter 9) |
