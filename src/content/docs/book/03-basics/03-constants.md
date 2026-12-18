---
title: "3.3. Constants"
description: "Declaring a constant with const: a value the compiler computes from literals, other constants and operators."
---
A constant is a named value the compiler computes:

```snello
# package main
#
# const Name = "world"
#
const KB = 1 << 10
const Greeting = "hello, " + Name
var buffer [4 * KB]byte
#
# func main() {}
```

`const` names a value the compiler computes from literals, other constants, the operators, and conversions between number types.

- A constant is declared at the top level of a file or inside a function.
- An array's length is such a value too.
- The compiler refuses a constant its type cannot hold.
- The constants of a package may be declared in any order.

[Constants](/book/21-constants/) says what a constant may be made of, how it is computed, and what is refused.
