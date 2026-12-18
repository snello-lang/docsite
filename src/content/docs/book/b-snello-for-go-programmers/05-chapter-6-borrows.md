---
title: "B.5. Chapter 6: Borrows"
description: "How Snello's ref and mut borrows replace Go's pointers to values, and which Go patterns the borrow rules refuse."
---
This page maps [Borrows: ref and mut](/book/06-borrows/) onto Go, where a pointer does the job of a borrow.

| In Go | In Snello |
|---|---|
| `func f(r *Rect)`: no copy, and maybe changed, maybe kept, maybe nil | `func f(r ref Rect)` reads and `func f(r mut Rect)` changes. Neither can keep it or be nil |
| `f(&x)` | `f(mut x)` to change `x`; `f(x)` or `f(ref x)` to read it |
| `p.field` through a pointer; `*p = v` to replace | The same: `n.value` through a borrow; `*cur = v` to replace |
| An append under a live pointer may reallocate, and the pointer silently keeps the old array | `xs.Push(v)` while a borrow of an element is live is a compile error |
| Changing a map during `range` is allowed, and an entry added may or may not be produced | A compile error: a write during a read |
| `if v, ok := m[k]; ok { v.n++ }` changes a copy, silently | `if v := m.Get(ref k) { v.n += 1 }` is refused: `v.n is lent for reading, and this changes it`. `if v := m.GetMut(ref k) { v.n += 1 }` changes the entry where it lies. A `Copy` payload bound through a place is copied, as `:=` copies it; to change it in place, write `match mut xs[0] { Full(n) => *n += 1 }` |
| A `(v, ok)` result leaves the value it came from usable | `o.Expect(msg)` takes `o` unless its type is `Copy`: a value handed out is not kept |
| Return a pointer to a local; the GC keeps it alive | Refused, for a local `s` of a function `f`: `s ends with f, so a borrow of it cannot be returned`. Return the value |
| A closure capturing a local by reference, returned from `counter()` | Refused: `closure captures n by borrow and cannot be returned`. Put the state in a struct with a method |
| A struct holding a `*string` into a buffer | A struct holding a `ref string` is itself a borrow. It is returned only as a borrow is, and never stored in an owned value ([Structs and closures that hold a borrow](/book/06-borrows/10-structs-and-closures-that-hold-a-borrow/)) |
| Pass the same slice to five goroutines | Refused: `a task cannot be given a borrow`. Move it, clone it, or share it through `sync.Arc` ([Sharing state: sync](/book/10-concurrency/06-sharing-state-sync/)) |
