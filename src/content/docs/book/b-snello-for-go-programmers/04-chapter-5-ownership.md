---
title: "B.4. Chapter 5: Ownership"
description: "Nothing here has a Go counterpart; the garbage collector made the questions disappear."
---
Nothing here has a Go counterpart; the garbage collector made the questions disappear. What to unlearn:

| In Go | In Snello |
|---|---|
| Assignment copies the value or the pointer; both names stay valid | Assignment moves; the old name is dead unless the type is `Copy` |
| Passing a slice or a struct copies its header or its bytes | Passing by value moves; pass `ref` or `mut` to keep it |
| `defer f.Close()` | A file closes itself when dropped; `f.Close()` consumes it and returns the error |
| Finalizers run eventually, or never | `Drop` runs at scope exit, early return and panic, in order; deferred calls run on a return and on a panic, as in Go, in one order with the drops |
| `x := xs[0]` copies the element | `x := xs[0]` copies a `Copy` element and is refused for any other, `xs[0] cannot leave the slice it is in`, since indexing lends; `xs.Remove(0)` or `take(mut xs[0])` moves it out, and `xs.Pop()` the last |
| `tmp := head; head = head.next` | `old := take(mut s.head)` |
| Copy a struct and hope it had no shared state | A struct of `Copy` fields alone copies on assignment, as an `int` does; any other is copied only by `s.Clone()`, for a type that lists `impl Clone`, and it is explicit |

## Where the model comes from

The ownership model is not Snello's invention. One owner per value, borrows that are either many readers or one writer, and a `Drop` that runs when the owner is done are the model Rust made mainstream, and before Rust they were the affine types and the region-checked pointers of research languages such as Cyclone. A Rust programmer recognizes Snello's chapters 5 and 6 at once, and that is deliberate: it is a model with a decade of use on real systems, and it is what lets Snello drop the garbage collector that Go's simplicity leans on.

Where Snello differs is in what it leaves out, and this is the bet the compiler's first checker was built to test:

| In Rust | In Snello |
|---|---|
| Lifetime annotations, `fn f<'a>(x: &'a T, y: &T) -> &'a U`, say which input a returned borrow comes from where the elision rules, the receiver or the only borrowed input, do not decide | None to name. A returned borrow comes from the receiver or from the only borrowed parameter; anywhere else, returned or stored, the parameter is marked with one word, `keep a, b ref T` |
| A borrow is a first-class value: it can live in a struct, a `Vec`, a channel, and the type system tracks its lifetime through all of them | A borrow lives inside one function and cannot be stored, sent or captured by a task; a long-lived structure that points into another uses an arena with indices (chapter 13) |
| `&x`, `&mut x` at every call site; `x.method()` borrows implicitly | `f(x)` lends for reading with no keyword, `f(mut x)` for writing; `ref` and `mut` on the parameter say the rest |
| Programs that need a lifetime are written with one | Those programs are refused; the eight core programs of the design compile, run and free everything without one |

The restriction on borrows is real, and it is what makes the absence of annotations possible: when a borrow cannot leave its function, every lifetime can be inferred or the program rejected, with nothing to write either way.
