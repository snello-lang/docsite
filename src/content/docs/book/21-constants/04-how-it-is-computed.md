---
title: "21.4. How it is computed"
description: "How the compiler computes a constant in its type's arithmetic, the values it refuses with their messages, and how integers and floats are worked out."
---
The compiler works the value out in the arithmetic of the constant's type, one operation at a time. It refuses a value the type cannot hold. Arithmetic on variables wraps at run time, but a constant is a number written down, and one written past its type is a mistake:

| Refused | The message |
|---|---|
| `const Narrow i32 = 1 << 40` | `1099511627776 does not fit in an i32, which holds -2147483648 to 2147483647` |
| `const Below u8 = 1 - 2` | `-1 does not fit in a u8, which holds 0 to 255` |
| `const Halved = KB / 0`, `KB % 0` | `this divides by zero` |
| `const Back = 1 << -1` | `a shift moves bits by 0 or more places, not by -1` |
| `const Cut = int(2.5)` | `2.5 has a fraction, and an int holds none`: a conversion keeps the value |
| `const Byte = u8(KB)` | `1024 does not fit in a u8, which holds 0 to 255` |
| `const Far = 1e308 * 10.0` | `1e308 * 10.0 does not fit in an f64`: no constant is infinite |

An integer is computed exactly:

- a division truncates toward zero;
- a remainder has the sign of the number divided;
- `>>` keeps the sign;
- `^` flips the bits of the type's width, so `^u8(0x0f)` is `240`.

A float is computed as the processor computes it, rounded to `f64` or to `f32` after each operation. So `const Third f32 = 1.0 / 3.0` is the same `f32`, to the bit, as `f32(one) / f32(three)` on variables. `-0.0` stays a negative zero.

An integer converted to a float is rounded to the nearest float. A comparison gives a `bool`.

Only a constant and an array length are computed by the compiler. Anything else is ordinary arithmetic, done when the program runs: `x := KB * KB` multiplies two `int`s at run time, and wraps if it must.
