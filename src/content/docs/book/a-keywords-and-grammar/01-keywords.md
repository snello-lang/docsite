---
title: "A.1. Keywords"
description: "Thirty words are reserved and cannot be used as names."
---
Thirty words are reserved and cannot be used as names.

| | | | | |
|---|---|---|---|---|
| `break` | `case` | `chan` | `const` | `continue` |
| `default` | `defer` | `else` | `enum` | `for` |
| `func` | `if` | `impl` | `import` | `keep` |
| `map` | `match` | `mut` | `package` | `range` |
| `ref` | `return` | `select` | `Self` | `spawn` |
| `struct` | `super` | `switch` | `trait` | `type` |
| `var` |  |  |  |  |

`Self` has meaning only inside a trait, and `super` inside a method, a trait's or a type's own (chapter 11). `switch` has no meaning at all: Snello has no switch statement, `match` does its work on a value and, written with no value, on conditions, and the word is reserved so that a program written with one is told so. `None`, `Some`, `Ok`, `Err`, `true`, `false`, the type names and the built-in functions are predeclared names, not keywords: they are visible in every file and can be shadowed, though nothing good comes of it.
