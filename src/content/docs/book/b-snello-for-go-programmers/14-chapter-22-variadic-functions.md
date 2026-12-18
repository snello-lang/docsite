---
title: "B.14. Chapter 22: Variadic functions"
description: "How Snello's variadic functions differ from Go's: ...T takes the arguments it is given, and ...ref T borrows them with no allocation."
---
This page maps [Variadic functions](/book/22-variadic-functions/) onto Go.

| In Go | In Snello |
|---|---|
| `func Sum(xs ...int)` receives a slice, and `Sum(s...)` shares the caller's array | `...T` receives an owned slice the arguments are moved into. `Sum(s...)` moves `s` in, so the function owns it ([...T: the function takes the arguments](/book/22-variadic-functions/02-t-the-function-takes-the-arguments/)) |
| One form | `...ref T` lends each argument for the call, laid out on the caller's stack, with no allocation. The function returns no borrow of them ([...ref T: the function borrows them](/book/22-variadic-functions/03-ref-t-the-function-borrows-them/)) |
| `f(xs...)` with `xs []T` | The same. For `...ref T`, `xs` is lent, and a variadic function passes its own `xs...` on for free ([Passing a slice on](/book/22-variadic-functions/04-passing-a-slice-on/)) |
| `func(...int)` is a type of its own | The same, written `func(...int)` or `func(...ref string)` |
