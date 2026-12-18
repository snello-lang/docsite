---
title: "B.5. Chapter 6: Borrows"
description: "Chapter 6: Borrows, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| `func f(r *Rect)`: no copy, and maybe mutated, maybe kept, maybe nil | `func f(r ref Rect)` reads, `func f(r mut Rect)` changes; neither can keep it or be nil |
| `f(&x)` | `f(mut x)` to change `x`; `f(x)` or `f(ref x)` to read it |
| `p.field` through a pointer; `*p = v` to replace | The same: `n.value` through a borrow; `*cur = v` to replace |
| Append under a live pointer may reallocate, and the pointer silently keeps the old array | `xs.Push(v)` while an element borrow is live is a compile error |
| Modify a map during `range`: allowed, and an entry added may or may not be produced | A compile error: a write during a read |
| `if v, ok := m[k]; ok { v.n++ }` changes a copy, silently | `if v := m.Get(ref k) { v.n += 1 }` is refused, `v.n is lent for reading, and this changes it`; `if v := m.GetMut(ref k) { v.n += 1 }` changes the entry where it lies. A `Copy` payload bound through a place is copied, as `:=` copies it: write `match mut xs[0] { Full(n) => *n += 1 }` to change it in place |
| A `(v, ok)` result leaves the value it came from usable | `o.Expect(msg)` takes `o` unless its type is `Copy`: a value handed out is not kept |
| Return a pointer to a local; the GC keeps it alive | `s ends with ..., so a borrow of it cannot be returned`; return the value |
| A closure capturing a local by reference, returned from `counter()` | Rejected; put the state in a struct with a method |
| A struct holding a `*string` into a buffer | A struct holding `ref string` is itself a borrow: returned only like a borrow, never stored |
| Pass the same slice to five goroutines | `a task cannot be given a borrow`; move it, clone it, or share it through `sync.Arc` |
