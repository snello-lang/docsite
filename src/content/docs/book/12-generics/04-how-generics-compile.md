---
title: "12.4. How generics compile"
description: "Each use of a generic with its own type arguments is compiled as a type or function of its own, so it costs what hand-written code does."
---
Each use of a generic with its own type arguments becomes a type or function of its own in the compiled program. `List<int>` and `List<string>` are two structs, and `Map` called with `int` and `string` is one function.

A generic body is compiled once per such instance, with the arguments in place. So a call of a generic function costs what a call of a plain one does, and a `List<int>` is laid out as if it had been written by hand.

The price is paid at compile time, once per instance. That is why an instance chain without end is refused ([Generic enums](/book/12-generics/03-generic-enums/)).
