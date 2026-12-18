---
title: "11. Traits"
description: "How to declare a trait, implement it on a type, give it defaults and fields, bound a generic by it, and use it as a type."
---
A trait is a set of methods a type promises to have. A type declares which traits it implements, and the compiler checks the promise. A trait is also what a generic function asks of its type parameters: `T: Shape` means any `T` that implements `Shape`, and inside the function `T` has `Shape`'s methods.

This chapter shows how to declare a trait and implement it, and how default methods, `super` and trait fields work. It shows which default a type gets when several traits give one, how a trait bounds a type parameter, and the traits the language provides. It ends with traits used as types and traits that take type parameters.

Many of the samples are cut from the [traits example](https://github.com/snello-lang/snello/blob/main/examples/traits/traits.snello) in Snello's repository.

The reasoning behind traits is in the design note [Snello language design](https://github.com/snello-lang/snello/blob/main/_docs/design/01-language-design.md#traits).
