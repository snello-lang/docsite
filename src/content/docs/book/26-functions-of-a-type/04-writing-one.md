---
title: "26.4. Writing one"
description: "Writing one, a section of 26. Functions of a type."
---
- **On a declared type of the package, of any kind.** `func Point.Of(...)` belongs to the struct `Point`, and is declared in `Point`'s package as a method is; an enum has them, `func Shape.Unit() Shape`, and so does a type declared over another, `func Celsius.Parse(text ref string) Celsius?` for `type Celsius f64`. Another package's type, and a predeclared type, `func int.Of()`, take none, as they take no methods. From another package one is called through the type, `geo.Point.Of(1, 2)`, when it is exported.
- **On a generic type.** The type's parameters are written after its name, `func Pair<A, B>.Of(a A, b B) Pair<A, B>`, and the call names an instance, `Pair<int, string>.Of(1, "a")`.
- **With type parameters of its own.** After the function's name, `func Point.Twice<T: Clone>(v T) (T, T)`, called `Point.Twice<string>(s)`.
- **As a value.** `f := Point.Of` is a function value, as a package function's name is.
- **One name, one member.** A type's functions and methods share names: `Of` is a method or a function of `Point`, not both.
