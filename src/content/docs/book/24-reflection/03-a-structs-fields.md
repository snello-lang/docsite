---
title: "24.3. A struct's fields"
description: "How fields(T) gives a struct's fields to a loop the compiler writes out once for each, and what a field's name, type, default and value are."
---
In a `struct` arm, `fields(T)` gives the struct's fields to a loop. The compiler writes the loop out once for each field:

- `f.name` is the field's name, a constant string;
- `f.type` is its type, written where a type is, `readValue<f.type>(mut r)`, or matched, `match f.type { E? => ..., _ => ... }`;
- `f.default` is its [default](/book/23-default-field-values/), an `f.type?`, `None` for a field without one;
- `v.[f]` is the field `f` of `v`, as `v.x` is the field `x`.

`v.[f]` is lent: read through a `ref`, and changed through a `mut`. It is never moved out of `v`. The function is compiled for types it does not know, and one of them may implement [`Drop`](/book/05-ownership/07-dropping/#drop), whose `Drop` reads every field. `consume(v.[f])` is refused: `v.[f] cannot leave v`.

Each copy of the loop is a block of its own. So no `break` or `continue` leaves the loop, and the loop holds no `defer` or `select`. Test the field with an `if`.
