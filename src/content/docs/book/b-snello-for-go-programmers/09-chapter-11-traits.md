---
title: "B.9. Chapter 11: Traits"
description: "Chapter 11: Traits, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| `type Shape interface { Area() float64 }` | `trait Shape { func (s ref Self) Area() f64 }`: the receiver says how the method borrows the value |
| A type satisfies an interface by having the methods | A type implements a trait by saying so, `struct Circle impl Shape { ... }`; the compiler then checks the methods |
| A struct with the right methods is a `Shape` wherever one is wanted | A struct that does not list `impl Shape` is not a `Shape`, whatever its methods |
| `type Solid interface { Shape; Volume(h float64) float64 }`: embedding | `trait Solid: Shape { func (s ref Self) Volume(h f64) f64 }`: refinement |
| `func TotalArea[T Shape](xs []T) float64`: a constraint | `func TotalArea<T: Shape>(xs ref []T) f64`: a bound; several are joined with `+` |
| `comparable`, `cmp.Ordered`, `any` | `Eq`, `Ord`, and no bound at all; `Copy` is a bound too |
| `var s Shape = Circle{}`, `[]Shape`: an interface value | The same, at one allocation and one indirect call each time, where Go's compiler leaves out the allocation for a value that does not escape; the value is owned and moves, and a borrow cannot become one |
| `struct L { Point; label string }`: embedding | `struct L { at Point; label string }`: every field has a name, `a field needs a name before its type`; nothing is promoted |
| No default methods; share code with embedding or a helper function | Default methods in the trait, `super` to reach the one a method overrides, and trait fields (chapter 11) |
| Type assertions and type switches on an interface value | Not in Snello: a trait value is used through its methods, and a `match` is for enums |
