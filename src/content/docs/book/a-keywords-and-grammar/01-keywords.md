---
title: "A.1. Keywords"
description: "The thirty-one words Snello reserves, which cannot be used as names, and the predeclared names, which can."
---
Thirty-one words are reserved and cannot be used as names.

| | | | | |
|---|---|---|---|---|
| `break` | `case` | `chan` | `const` | `continue` |
| `default` | `defer` | `else` | `enum` | `for` |
| `func` | `if` | `impl` | `import` | `keep` |
| `map` | `match` | `mut` | `package` | `range` |
| `ref` | `return` | `select` | `Self` | `spawn` |
| `struct` | `super` | `switch` | `trait` | `type` |
| `var` |  |  |  |  |

- `Self` has meaning only inside a trait, and `super` only inside a method, a trait's or a type's own ([Traits](/book/11-traits/)).
- `switch` has no meaning at all. Snello has no switch statement: `match` does its work on a value and, written with no value, on conditions. The word is reserved so that a program written with one is told so.

`None`, `Some`, `Ok`, `Err`, `true`, `false`, the type names and the built-in functions are predeclared names, not keywords. They are visible in every file and can be shadowed, though nothing good comes of it.
