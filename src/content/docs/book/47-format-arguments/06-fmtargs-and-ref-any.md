---
title: "47.6. fmt.Args and ...ref any"
description: "fmt.Println(args ...ref any) prints values with no format, each by %v; fmt.Printf(a fmt.Args) takes a format and its arguments."
---
`fmt.Println(args ...ref any)` prints values with no format, each by `%v`; `fmt.Printf(a fmt.Args)` takes a format and its arguments. `any` is no type a value has: the compiler writes each call of `Println` by its arguments' own types, which is possible only because `Println` has no body. A function with a body runs for every caller, so it needs a value that says how to format each argument, and `fmt.Args` is that value. That is why `...ref any` stays `fmt`'s, and why any function that takes a format takes a `fmt.Args`.
