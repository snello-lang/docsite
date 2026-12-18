---
title: "21.2. What a constant is made of"
description: "A constant's value is a constant expression:"
---
A constant's value is a constant expression:

- literals: numbers, characters, `true` and `false`, strings;
- the names of other constants, of this package or another's, `math.MaxInt8`;
- the operators over numbers, `+ - * / %`, `& | ^ &^ << >>`, the unary `-` and `^`;
- the comparisons, `== != < <= > >=`, and `&& || !` over booleans;
- `+` joining strings;
- the conversions between number types, `f64(KB)`, `u8(Limit)`, `Celsius(100)` for a type declared over a number type;
- a string or a bool given another name of its kind, `Name("host")` for `type Name string`, which is how an attribute over a string is written (chapter 25);
- parentheses.

Nothing else is constant, since its value is known only when the program runs. A call, a variable, an element of a slice, `len` and a conversion of a number to a string, `string('A')`, are refused, each with its reason: the part that is not constant, or `constant 65 does not convert to string`:

```snello ignore
const n = size()        // size() is not constant
const m = count * 2     // count is not constant: count is a var
```

Such a value is a `var`, which takes any value and is made the first time it is used.

A constant is a number, a boolean or a string, or a type declared over one of them. A struct whose fields are constant expressions is a constant too, `const Origin = Point{x: 0, y: 0}`, and is read by its fields where it is used; it is a value only as a whole, so it is no part of another constant's expression, and an array or a slice is never a constant.
