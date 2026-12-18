---
title: "26.6. What is refused"
description: "What is refused, a section of 26. Functions of a type."
---
| Written | Refused with |
|---|---|
| `p.Of(1)`, a function of `P` called on a value | `Of is a function of P, which takes no value of it: call P.Of(...)` |
| `P.X()`, a method called on the type | `X is a method of P: call it on a value of it` |
| `P.Nope()` | `P has no function Nope` |
| `func (p ref P) Of()` beside `func P.Of()` | `P.Of redeclared` |
| `func int.Of()` | `a function of a type is declared on a declared type` |
| `func (q ref Q) Parse(...)` for a trait requiring a function | `Q.Parse is a method, and Parse wants a function of the type` |
| `trait T { func F() int { return 1 } }` | `a trait's function has no default body` |
| `x.Count()`, `x` a value of a trait that requires `Count` | `cannot call Count through Named: it is a function of the type, which takes no value` |
| `v.Make()`, `v` a value of a parameter `T: Mk` | `Make is a function of T, which takes no value of it: call T.Make(...)` |
| `via<K>()`, the trait `K` given for a bound of itself | `the function K of K takes no value, and a trait value has no type to call it on` |
| `G.Count()`, `G` generic | `G is generic: name an instance, G<...>.Count` |
| `g := P.Twice`, a generic function of `P` not called | `cannot use the generic function Twice without calling it` |
| `func G<A: Clone>.Dup(...)` | `a function of a type names its type's parameters, whose bounds the type declares` |
| `E.A()`, `A` a variant of `E` | `E has no function A: A is a variant of it, written by its name, A` |
| `func Show.Default()`, `Show` a trait, generic or of the language, `Clone` | `Show is a trait: it lists the functions it requires, func Default(...), and each type that implements it declares its own` |
| `func Result<T, E>.Of()`, a type of the language or of another package | `cannot define new functions on non-local type Result` |
| `func G<int>.Of()`, a type argument where the type's parameter is named | `a function of a type names the type's parameters: G<A>` |
| `func G<A>.Of<A>(...)`, a function's own parameter named as its type's | `A is already a type parameter of G: name Of's own another way` |
| `Self.Count()` outside a trait | `Self is only defined inside a trait` |
