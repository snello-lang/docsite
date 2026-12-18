---
title: "B.13. Chapter 21: Constants"
description: "How Snello's typed constants differ from Go's untyped ones: folding in their own type, no iota, a negative zero, and constant structs."
---
This page maps [Constants](/book/21-constants/) onto Go.

| In Go | In Snello |
|---|---|
| `const KB = 1 << 10`, untyped, exact to 512 bits in Go's compiler, and folded wherever a constant expression is written | Typed by its context, and folded in its own type, with an overflow refused, in a `const` and in an array length. Elsewhere `x := KB * KB` is run-time arithmetic, and wraps on overflow ([How it is computed](/book/21-constants/04-how-it-is-computed/)) |
| `iota` in a `const` block | An `enum`, whose cases are named |
| `-0.0` is a zero | `-0.0` is a negative zero, as at run time |
| `len("abc")` is a constant | `len` is not constant: `len("abc") is not constant`. Write the number, or make it a `var` |
| A constant is a basic type | A struct of constant fields may be a constant too, read by its fields ([What a constant is made of](/book/21-constants/02-what-a-constant-is-made-of/)) |
