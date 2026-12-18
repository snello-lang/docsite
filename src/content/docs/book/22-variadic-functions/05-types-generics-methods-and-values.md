---
title: "22.5. Types, generics, methods and values"
description: "A function's type writes the form, func(...int) int, func(string, ...ref string), and is a type of its own: Sum is not a func([]int) int."
---
A function's type writes the form, `func(...int) int`, `func(string, ...ref string)`, and is a type of its own: `Sum` is not a `func([]int) int`. A variadic function is a value like any other, `add := Sum; add(7, 8)`, and a closure may be variadic, `func(xs ...int) int { ... }`.

A generic element is inferred from every argument: `Count(1, 2)` makes `T` an `int`, and `Count(1, "a")` is refused. A call with no argument gives nothing to infer from and writes the type, `Count<int>()`.

A method may be variadic, and so may a trait's: an implementing type's method takes the same form, and a call through a trait value or a bound passes the arguments as a direct call does, none at all included.

A spawned call builds the slice at the spawn, where it evaluates every argument; a `...ref T` argument cannot cross to another task, as no borrow can. A deferred call evaluates its arguments when the `defer` runs and builds the slice when the call does, so it holds what a `...ref T` argument lends until the function returns, as it holds any borrowed argument: the borrowed variable must live that long and is not moved before, and a temporary is refused, `defer show(ref made())`, since it is gone by then.

An enum variant's field is not variadic: it holds one value, a slice for many.
