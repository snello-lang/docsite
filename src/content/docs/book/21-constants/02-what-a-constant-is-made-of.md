---
title: "21.2. What a constant is made of"
description: "The parts a constant expression may use: literals, other constants, operators, comparisons, conversions and struct literals of constant fields."
---
A constant's value is a constant expression. It may use:

- literals: numbers, characters, `true` and `false`, strings;
- the names of other constants, of this package or another's, such as `math.MaxInt8`;
- the operators over numbers, `+ - * / %` and `& | ^ &^ << >>`, and the unary `-` and `^`;
- the comparisons, `== != < <= > >=`, and `&& || !` over booleans;
- `+` joining strings;
- the conversions between number types, such as `f64(KB)`, `u8(Limit)`, or `Celsius(100)` for a type declared over a number type;
- a string or a bool given another name of its kind, `Name("host")` for `type Name string`, which is how an [attribute](/book/25-attributes/02-declaring-an-attribute/) over a string is written;
- parentheses.

Nothing else is constant, since its value is known only when the program runs. The compiler refuses a call, a variable, an element of a slice, `len`, and a conversion of a number to a string, `string('A')`. Each refusal gives its reason: the part that is not constant, or `constant 65 does not convert to string`:

```snello ignore
const n = size()        // size() is not constant
const m = count * 2     // count is not constant
```

Such a value is a `var`, which takes any value and is made the first time it is used.

A constant is a number, a boolean or a string, or a type declared over one of them.

A struct whose fields are constant expressions is a constant too, `const Origin = Point{x: 0, y: 0}`. You read it by its fields where you use it. It is a value only as a whole, so it is no part of another constant's expression. An array or a slice is never a constant.
