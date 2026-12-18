---
title: "24.3. A struct's fields"
description: "In a struct arm, fields(T) gives the struct's fields to a loop, which the compiler writes out once for each:"
---
In a `struct` arm, `fields(T)` gives the struct's fields to a loop, which the compiler writes out once for each:

- `f.name` is the field's name, a constant string;
- `f.type` is its type, written where a type is, `readValue<f.type>(mut r)`, or matched, `match f.type { E? => ..., _ => ... }`;
- `f.default` is its default (chapter 23), an `f.type?`, `None` for a field without one;
- `v.[f]` is the field `f` of `v`, as `v.x` is the field `x`.

`v.[f]` is lent, read through a `ref` and changed through a `mut`, never moved out of `v`: the function is compiled for types it does not know, and one of them may implement `Drop`, whose `Drop` reads every field (chapter 5). `consume(v.[f])` is refused, `a field a loop over a type's parts reaches is lent`.

Since each copy of the loop is a block of its own, no `break` or `continue` leaves the loop, and it holds no `defer` or `select`; test the field with an `if`.
