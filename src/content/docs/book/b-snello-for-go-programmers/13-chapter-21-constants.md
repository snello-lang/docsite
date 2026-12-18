---
title: "B.13. Chapter 21: Constants"
description: "Chapter 21: Constants, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| `const KB = 1 << 10`, untyped, exact to 512 bits in Go's compiler, folded wherever a constant expression is written | Typed by its context, folded in its own type with an overflow refused, in a `const` and an array length; elsewhere `x := KB * KB` is run-time arithmetic and wraps on overflow |
| `iota` in a `const` block | an `enum`, whose cases are named |
| `-0.0` is a zero | `-0.0` is a negative zero, as at run time |
| `len("abc")` is a constant | `len` is not constant; write the number, or make it a `var` |
| a constant is a basic type | a struct of constant fields may be a constant too, read by its fields |
