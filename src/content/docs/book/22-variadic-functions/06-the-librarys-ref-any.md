---
title: "22.6. The library's ...ref any"
description: "Why fmt.Println takes ...ref any, a form only the library uses, and how a function that takes a format and its arguments is written."
---
`fmt.Println` and its kin are declared `func Println(args ...ref any)`. That form is the library's alone. The compiler writes those functions itself and prints each argument by its own type, so they take no slice.

A program's variadic parameter names its type, `...T` or `...ref T`.

A function that takes a format and its arguments, as `Printf` does, is not variadic. It takes a `fmt.Args`, which any program's function may take, as [Format arguments](/book/47-format-arguments/) shows.
