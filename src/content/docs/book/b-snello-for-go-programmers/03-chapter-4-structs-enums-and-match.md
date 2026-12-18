---
title: "B.3. Chapter 4: Structs, enums and match"
description: "Unchanged: struct fields, keyed literals, dot access, methods with receivers."
---
Unchanged: struct fields, keyed literals, dot access, methods with receivers.

| In Go | In Snello |
|---|---|
| `type Node struct { ... }` | `struct Node { ... }`; Go's spelling is refused with Snello's |
| `type Shape interface { ... }` | `trait Shape { ... }` (chapter 11) |
| `type Celsius float64`, a new type over another | the same, `type Celsius f64`, and the only thing `type` declares: no assignment from `f64` without `Celsius(x)`, none of the methods written for the type under it, its own and the traits it lists, `type Celsius f64 impl fmt.Stringer` |
| `type Name = Other`, an alias | None: `expected type, found '='`; a name is one type. `byte` and `rune` are the predeclared aliases of `u8` and `i32` |
| Value and pointer receivers, `(t Tree)` and `(t *Tree)` | Three receivers: `(t ref Tree)` reads, `(t mut Tree)` changes, `(t Tree)` takes |
| A `const` block with `iota`, or an interface with one struct per case | `enum`, with fields per variant |
| A type switch | `match`, exhaustive, usable as an expression |
| `switch` on an enum constant | `match`; a missing case is a compile error |
| `switch x { case 1, 2: ... default: ... }` | `match x { 1 \| 2 => ..., _ => ... }`: Snello has no `switch`, and `match` takes literals, ranges and guards |
| A `switch` with no value, `switch { case x > 0: ... default: ... }` | `match { x > 0 => ..., _ => ... }`: the conditions in turn, the arm `_` required and last |
| `v, ok := m[k]` | `if v := m.Get(ref k) {` |
| `struct{}` and anonymous structs | None: a struct is declared; a value with nothing in it is `()` |
