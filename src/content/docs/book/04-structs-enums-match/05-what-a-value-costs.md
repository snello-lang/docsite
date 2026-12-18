---
title: "4.5. What a value costs"
description: "How structs, enums, optionals, results and owned pointers are laid out in memory, and what building and matching them costs."
---
This page says how each kind of value is laid out in memory, and what building and matching one costs. Of them all, only `&expr` allocates.

| Value | Laid out as |
|---|---|
| a struct | its fields in order, nothing more: no header, no hidden pointer |
| an enum | a small tag, followed by room for the largest variant's payload |
| `T?` | a flag and room for a `T` |
| `Result<T, E>` | a flag and room for whichever of `T` and `E` it holds |
| a pointer | one machine word |

So the `Shape` of [A taste](/book/01-introduction/01-a-taste/) is one tag and two `f64`, wherever it is stored. And `*Node?` is a word and a flag, which is how a recursive type stays finite.

## Building and matching

- Building a variant writes the tag and the payload in place. It allocates nothing.
- `match` reads the tag and compares it to the arm's variant, in order, and binds names to the payload's fields where they lie.
- A `match` on a borrow binds borrows of the fields, and copies nothing either.
- A `match` on a place reached through a borrow copies the fields a `:=` would copy, and borrows the rest. [Matching through a borrow](/book/06-borrows/07-matching-through-a-borrow/) covers it.
- `&expr` moves the value into a cell on the heap, and gives back the owned pointer to it.

These are also the rules the compiler follows. `snello emit FILE` shows them applied to a program.
