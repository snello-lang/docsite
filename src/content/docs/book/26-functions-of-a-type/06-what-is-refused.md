---
title: "26.6. What is refused"
description: "The functions of a type the compiler refuses, and the message it prints for each."
---
Each row is a program the compiler refuses, and the message it prints: the headline, then its `why:` line or the line that says what to write.

| Written | Refused with |
|---|---|
| `p.Of(1)`, a function of `P` called on a value | `Of is a function of P, which takes no value of it`; `why: call P.Of(...)` |
| `P.X()`, a method called on the type | `X is a method of P`; `why: call it on a value of it` |
| `P.Nope()` | `a P has no Nope` |
| `func (p ref P) Of()` beside `func P.Of()` | `P.Of redeclared; first declared at 5:16`, the line and column of the first |
| `func int.Of()` | `a function of a type is declared on a declared type`; `why: func Point.Of(...)` |
| `func (q ref Q) Parse(...)` for a trait requiring a function | `Q.Parse is a method, and Parse wants a function of the type` |
| `trait T { func F() int { return 1 } }` | `a trait's function has no default body`; `why: each type that implements the trait writes its own, func Point.F(...)` |
| `x.Count()`, `x` a value of a trait that requires `Count` | `cannot call Count through Named`; `why: it is a function of the type, which takes no value: call it on a type, T.Count(...)` |
| `v.Make()`, `v` a value of a parameter `T: Mk` | `Make is a function of T, which takes no value of it`; `why: call T.Make(...)` |
| `via<K>()`, the trait `K` given for a bound of itself | `cannot use K as the type parameter T of via`; `why: the function Make of K takes no value, and a trait value has no type to call it on` |
| `G.Count()`, `G` generic | `G is generic`, then `name an instance, G<...>.Count` |
| `g := P.Twice`, a generic function of `P` not called | `cannot use the generic function Twice without calling it` |
| `func G<A: Clone>.Dup(...)` | `a function of a type names its type's parameters, whose bounds the type declares`; `why: A takes none here` |
| `E.A()`, `A` a variant of `E` | `a variant is written without its enum, A`; `fix: write A` |
| `func Show.Default()`, `Show` a trait, generic or of the language, `Clone` | `Show is a trait`; `why: it lists the functions it requires, func Default(...), and each type that implements it declares its own` |
| `func Result<T, E>.Of()`, a type of the language or of another package | `cannot define new functions on non-local type Result` |
| `func G<int>.Of()`, a type argument where the type's parameter is named | `a function of a type names the type's parameters`; `why: G<A>` |
| `func G<A>.Of<A>(...)`, a function's own parameter named as its type's | `A is already a type parameter of G`, then `name Of's own another way` |
| `Self.Count()` outside a trait | `Self is only defined inside a trait` |
