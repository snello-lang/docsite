---
title: "48.3. Giving one"
description: "The length is a constant: a number, the name of a constant, or a constant expression in parentheses."
---
The length is a constant: a number, the name of a constant, or a constant expression in parentheses. A length parameter of the declaration around is passed on by its name:

```snello ignore
const capacity = 4

a := Ring<byte, 1024>{}
b := Ring<byte, capacity>{}
c := Ring<byte, (1 << 10)>{}           // the parentheses keep << out of the < >

func Drain<T, N: int>(r mut Ring<T, N>) int { ... }   // N passed on to Ring
```

The parentheses are needed because `<` and `>` already close the list of type arguments. A length must be known when the program is compiled, as an array's is:

```snello ignore
n := 4
d := Ring<byte, n>{}                   // ERROR "array length must be a non-negative integer constant: n is not constant"
e := Ring<byte, int>{}                 // ERROR "Ring's N is a length: give it a constant int, not int"
```

Usually the length is not written at all. A call finds it from the arguments, as it finds a type: `Sum(ref samples)` with a `[4]f64` gives `N` the length 4, and `Drain(mut r)` with a `Ring<byte, 16>` gives it 16. Two arguments that need two lengths for one parameter are refused as two types are, by the argument that does not fit.

`Ring<byte, 1024>` and `Ring<byte, (1 << 10)>` are the same type, since their lengths are equal.
