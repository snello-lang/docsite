---
title: "22.6. The library's ...ref any"
description: "fmt.Println and its kin are declared func Println(args ...ref any)."
---
`fmt.Println` and its kin are declared `func Println(args ...ref any)`. That form is the library's alone: the compiler writes those functions itself and prints each argument by its own type, so they take no slice. A program's variadic parameter names its type, `...T` or `...ref T`. A function that takes a format and its arguments, as `Printf` does, is not variadic: it takes a `fmt.Args`, which any program's function may, as [chapter 47](/book/47-format-arguments/) shows.
