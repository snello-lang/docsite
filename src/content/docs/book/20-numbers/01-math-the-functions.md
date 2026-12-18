---
title: "20.1. math: the functions"
description: "The functions of math on f64, their special cases from IEEE 754, and how exact their results are on each system."
---
Every function of `math` takes and returns an `f64`. A program working in another float type converts at the call, `f64(x)`. A literal written as an argument takes the type on its own, so `math.Pow(2, 10)` needs no `2.0`.

| Functions | What they return |
|---|---|
| `Floor`, `Ceil`, `Trunc`, `Round` | the whole number below, above, toward zero, and nearest, a half going away from zero |
| `Sqrt`, `Cbrt`, `Pow`, `Hypot` | the square root, the cube root, `x` to the power `y`, and the square root of `p*p + q*q` without overflow on the way |
| `Exp`, `Log`, `Log2`, `Log10` | e to the power `x`, and the logarithm to base e, 2 and 10 |
| `Sin`, `Cos`, `Tan` | the sine, cosine and tangent of an angle in radians |
| `Asin`, `Acos`, `Atan`, `Atan2` | the angle of a sine, a cosine and a tangent; `Atan2(y, x)` is the angle of the point, in the quadrant the two signs say |
| `Sinh`, `Cosh`, `Tanh` | the hyperbolic sine, cosine and tangent |
| `Mod` | the remainder of `x` divided by `y`, with the sign of `x` |
| `Abs`, `Min`, `Max` | the absolute value, the smaller and the larger |
| `Inf`, `NaN`, `IsInf`, `IsNaN` | an infinity by its sign, a value that is not a number, and the tests for them |
| `Signbit`, `Copysign` | whether a value is negative, negative zero included, and a value with another's sign |
| `Dim` | `x - y` when positive, else 0 |
| `Frexp`, `Ldexp` | a float as a fraction in [½, 1) and a power of two, `(f64, int)`, and the float back from them |
| `Modf` | the whole part and the fraction, `(f64, f64)`, both with the sign of `x` |
| `Remainder`, `FMA` | the IEEE remainder, `x` less the nearest multiple of `y`, and `x*y + z` rounded once |
| `Expm1`, `Log1p`, `Exp2` | e^x - 1 and log(1 + x), exact near zero where the plain forms lose their digits, and 2^x |
| `Asinh`, `Acosh`, `Atanh` | the inverse hyperbolic functions |
| `Gamma`, `Lgamma` | the gamma function, and the logarithm of its magnitude with its sign, `(f64, int)` |
| `Erf`, `Erfc` | the error function and its complement, exact where `1 - Erf(x)` would be zero |
| `Nextafter`, `Pow10` | the next float toward `y`, and 10^n over the whole range of a double, within one unit in the last place |
| `Float64bits`, `Float64frombits`, `Float32bits`, `Float32frombits` | the bits of a float as the unsigned integer of its width and back: a copy, which the compiler writes in place |

```snello title="functions.snello"
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# func main() {
fmt.Println(math.Floor(-2.5), math.Ceil(-2.5), math.Trunc(-2.5), math.Round(-2.5))   // -3 -2 -2 -3
fmt.Println(math.Sqrt(144), math.Mod(-7, 3))                                         // 12 -1
fmt.Printf("%.6f %.6f %.6f\n", math.Pow(2, 10), math.Log2(1024), math.Hypot(3, 4))   // 1024.000000 10.000000 5.000000
fmt.Printf("%.6f %.6f\n", math.Sin(math.Pi / 6), math.Atan2(1, -1))                  // 0.500000 2.356194
# }
```

```text
-3 -2 -2 -3
12 -1
1024.000000 10.000000 5.000000
0.500000 2.356194
```

## Pairs and bits

A function that answers two things returns a pair, taken apart where it is called:

- `frac, exp := math.Frexp(8)` gives `0.5` and `4`.
- `whole, frac := math.Modf(-2.5)` gives `-2` and `-0.5`.
- `lg, sign := math.Lgamma(-0.5)` gives the logarithm, and the sign of the gamma function there, `-1`.

A binary format or a hash reads a float through its bits: `math.Float64bits(1.0)` is `0x3ff0000000000000`, and `Float64frombits` makes the float back. The compiler writes the two as a copy of the bits, in place, so they cost nothing.

```snello title="bits.snello"
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# func main() {
fmt.Println(math.Float64bits(1.0), math.Float32bits(f32(1.0)), math.Float64frombits(0x4000000000000000))   // 4607182418800017408 1065353216 2
fmt.Println(math.Gamma(5), math.Erf(math.Inf(1)), math.Pow10(-3), math.Nextafter(1, 2))                    // 24 1 0.001 1.0000000000000002
# }
```

```text
4607182418800017408 1065353216 2
24 1 0.001 1.0000000000000002
```

## Special cases

The special cases are those of IEEE 754 as the C standard lists them, which Go's `math` follows too:

- the square root or the logarithm of a negative number is `NaN`;
- the logarithm of zero is `-Inf`;
- anything to the power zero is 1;
- a remainder by zero is `NaN`.

None of them is an error to handle: the result says what happened, and `IsNaN` and `IsInf` read it.

```snello title="special.snello"
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# func main() {
nan := math.Sqrt(-1)
fmt.Println(nan == nan, math.IsNaN(nan))                       // false true
fmt.Println(math.Log(0), math.IsInf(math.Log(0), -1))          // -Inf true
# }
```

```text
false true
-Inf true
```

A `NaN` equals nothing, itself included, so `x == math.NaN()` is always false, and `IsNaN` is the test. `IsInf(x, sign)` asks for the positive infinity with a sign above zero, the negative one with a sign below, and either with zero.

## How exact the results are

`Sqrt`, `Floor`, `Ceil`, `Trunc`, `Round`, `Mod`, `Abs` and `Copysign` are exact, the same on every system.

The others, the powers, logarithms and trigonometry, come from the system's math library, as Rust's and Swift's do. Each is within a few units in the last place of the true result: most within one, and the cube root on Linux within four. So the last digits may differ between systems, Windows' C runtime among them. The cube root of 27 is exactly 3 on one system and 3.0000000000000004 on another.

A program whose output must be the same everywhere prints them to the places it means, `%.6f`, and compares them within a tolerance, never with `==`.
