---
title: "B.3. Chapter 4: Structs, enums and match"
description: "How Snello's structs, new types, receivers, enums and match compare with Go's structs, interfaces, iota and switch."
---
This page maps [Structs, enums and match](/book/04-structs-enums-match/) onto Go. Struct fields, keyed literals, dot access and methods with receivers carry over unchanged.

| In Go | In Snello |
|---|---|
| `type Node struct { ... }` | `struct Node { ... }`. Go's spelling is refused with Snello's: `a struct or enum declaration is spelled 'struct Node {' or 'enum Node {'` |
| `type Shape interface { ... }` | `trait Shape { ... }`, and Go's spelling is refused: `an interface is a trait, spelled 'trait Shape { ... }'` ([Declaring a trait](/book/11-traits/01-declaring-a-trait/)) |
| `type Celsius float64`, a new type over another | The same, `type Celsius f64`, and it is the only thing `type` declares. An `f64` is not assigned to it without `Celsius(x)`. It has none of the methods written for the type under it, only its own and those of the traits it lists: `type Celsius f64 impl fmt.Stringer` |
| `type Name = Other`, an alias | None: `expected type, found '='`. A name is one type. `byte` and `rune` are the predeclared aliases of `u8` and `i32` |
| Value and pointer receivers, `(t Tree)` and `(t *Tree)` | Three receivers: `(t ref Tree)` reads, `(t mut Tree)` changes, and `(t Tree)` takes |
| A `const` block with `iota`, or an interface with one struct per case | `enum`, with fields per variant |
| A type switch | `match`, exhaustive, and usable as an expression |
| `switch` on an enum constant | `match`; a missing case is a compile error |
| `switch x { case 1, 2: ... default: ... }` | `match x { 1 \| 2 => ..., _ => ... }`. Snello has no `switch`, and `match` takes literals, ranges and guards |
| A `switch` with no value, `switch { case x > 0: ... default: ... }` | `match { x > 0 => ..., _ => ... }`: the conditions in turn, with the arm `_` required and last |
| `v, ok := m[k]` | `if v := m.Get(ref k) {` |
| `struct{}` and anonymous structs | None: a struct is declared, and a value with nothing in it is `()`. `struct{}{}` is refused: `a struct is declared with a name, struct Name { ... }; a value that carries nothing is ()` |
