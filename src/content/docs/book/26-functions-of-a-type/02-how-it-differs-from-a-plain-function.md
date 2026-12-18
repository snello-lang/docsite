---
title: "26.2. How it differs from a plain function"
description: "A function of a type costs what a plain function costs; it differs in generic code, where a trait can require it and T.Parse(s) can call it."
---
Where the type is known, a function of a type does not differ from a plain function. `Point.Of(1, 2)` and a package function `NewPoint(1, 2)` compile to the same direct call, at the same cost. The only difference there is where the name lives: under the type, or beside every other function of the package.

The difference is in generic code:

- A trait can require a function of the type, `func Parse(s ref string) Self?`.
- A generic function then asks for the one of the type it was given, `T.Parse(s)`.
- A plain function cannot be required by a trait, and there is no way to name "the `NewX` of whatever `T` is".

This is the one thing a function of a type does that a plain function cannot, and the reason it is in the language. `encoding/json`, written once for every type, makes a `Celsius` from text by calling `T.UnmarshalJSON(raw)`, where no value exists yet to call a method on.

So write a plain function when nothing generic needs it. Write a function of the type when a trait requires it, or when it belongs to the type and you want it found there.
