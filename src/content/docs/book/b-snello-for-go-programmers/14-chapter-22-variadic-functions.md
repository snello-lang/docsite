---
title: "B.14. Chapter 22: Variadic functions"
description: "Chapter 22: Variadic functions, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| `func Sum(xs ...int)` receives a slice, `Sum(s...)` shares the caller's array | `...T` receives an owned slice the arguments are moved into; `Sum(s...)` moves `s` in, so the function owns it |
| one form | `...ref T` lends each argument for the call, laid out on the caller's stack, with no allocation; the function returns no borrow of them |
| `f(xs...)` with `xs []T` | the same; for `...ref T`, `xs` is lent, and a variadic function passes its own `xs...` on for free |
| `func(...int)` is a type of its own | the same, written `func(...int)` or `func(...ref string)` |
