---
title: "B.4. Chapter 5: Ownership"
description: "What a Go programmer unlearns about assignment, copies, closing and dropping, and where Snello's ownership model comes from."
---
This page maps [Ownership](/book/05-ownership/) onto Go. Nothing in that chapter has a Go counterpart: the garbage collector made its questions disappear. Here is what to unlearn:

| In Go | In Snello |
|---|---|
| Assignment copies the value or the pointer; both names stay valid | Assignment moves. The old name is dead unless the type is `Copy` |
| Passing a slice or a struct copies its header or its bytes | Passing by value moves; pass `ref` or `mut` to keep it |
| `defer f.Close()` | A file closes itself when dropped. `f.Close()` consumes it and returns the error |
| Finalizers run eventually, or never | `Drop` runs at scope exit, at an early return and at a panic, in order. Deferred calls run on a return and on a panic, as in Go, in one order with the drops |
| `x := xs[0]` copies the element | `x := xs[0]` copies a `Copy` element, and is refused for any other, since indexing lends: `xs[0] cannot leave the slice it is in`. `xs.Remove(0)` or `take(mut xs[0])` moves it out, and `xs.Pop()` the last |
| `tmp := head; head = head.next` | `old := take(mut s.head)` |
| Copy a struct and hope it had no shared state | A struct of `Copy` fields alone copies on assignment, as an `int` does. Any other struct is copied only by `s.Clone()`, for a type that lists `impl Clone`, and the copy is explicit |

## Where the model comes from

The ownership model is not Snello's invention. It rests on three ideas:

- one owner per value;
- borrows that are either many readers or one writer;
- a `Drop` that runs when the owner is done.

Rust made this model mainstream. Before Rust, it was the affine types and the region-checked pointers of research languages such as Cyclone. A Rust programmer recognizes [Ownership](/book/05-ownership/) and [Borrows: ref and mut](/book/06-borrows/) at once, and that is deliberate. The model has a decade of use on real systems, and it is what lets Snello drop the garbage collector that Go's simplicity leans on.

Snello differs from Rust in what it leaves out:

| In Rust | In Snello |
|---|---|
| Lifetime annotations, `fn f<'a>(x: &'a T, y: &T) -> &'a U`, say which input a returned borrow comes from, where the elision rules (the receiver, or the only borrowed input) do not decide | None to name. A returned borrow comes from the receiver or from the only borrowed parameter. Anywhere else, returned or stored, the parameter is marked with one word: `keep a, b ref T` ([keep: a borrow used after the call](/book/06-borrows/09-keep-a-borrow-used-after-the-call/)) |
| A borrow is a first-class value: it can live in a struct, a `Vec` or a channel, and the type system tracks its lifetime through all of them | A borrow can be held by a struct, a slice or a map that is then a borrow itself, but never by an owned value: not behind a `*T`, not in a channel, and not in a task. A long-lived structure that points into another uses an arena with indices ([Arenas and indices](/book/13-arenas-and-indices/)) |
| `&x` and `&mut x` at every call site; `x.method()` borrows implicitly | `f(x)` lends for reading, with no keyword, and `f(mut x)` for writing. `ref` and `mut` on the parameter say the rest |
| Programs that need a lifetime are written with one | Those programs are refused |

The restriction on borrows is real, and it is what makes the absence of annotations possible. Since a borrow never ends up in an owned value, every lifetime is inferred, or the program is refused.
