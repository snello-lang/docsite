---
title: "3.4. Numbers"
description: "Snello's integer and float types, literals and conversions, and what happens on overflow, on a shift and when a float becomes an integer."
---
| Kind | Types |
|---|---|
| Signed integers | `i8`, `i16`, `i32`, `i64`, `int` |
| Unsigned integers | `u8`, `u16`, `u32`, `u64`, `uint` |
| Floating point | `f32`, `f64` |
| Aliases | `byte` is `u8`, `rune` is `i32` |

`int` and `uint` are the word size of the machine. `int` is the type of an index and a length. There is no `uintptr`, no `i128` and no complex type.

## Literals and conversions

A literal takes the type its context asks for. A conversion is a call of the type name:

```snello
# package main
#
# struct Lexer {
# 	src string
# 	pos int
# }
#
# func main() {
# 	l := Lexer{src: "42", pos: 1}
# 	first := l.src[0]
# 	n := 0
# 	c := l.src[1]
v := f64(first - '0')               // first is a byte; v is f64
v = v*10 + f64(l.src[l.pos] - '0')  // 10 is f64 because v is
n = n*10 + int(c - '0')
# }
```

A literal never carries a type of its own into an expression. `10` is an `f64` in the second line because `v` is, and an `int` in the third because `n` is. Mixing two number types in one expression needs a conversion.

A literal its type cannot hold is refused: `256 does not fit in a u8, which holds 0 to 255`. A minus sign before a literal makes it the negative number, so `-128` is an `i8` and `128` is not.

An integer is written in one of four bases:

| Prefix | Base |
|---|---|
| none | ten |
| `0x` | sixteen |
| `0o` | eight |
| `0b` | two |

An integer that begins with a zero and no letter is in base eight too, as in Go. So `0755` is 493, and `08` is refused for its digit: `invalid digit '8' in octal literal 08`.

## Overflow and shifts

- Integer arithmetic wraps on overflow, at the width of its type: a `u8` holding 255, plus one, is 0 wherever the sum is read. A number written down does not wrap, as the literals above show.
- A shift by the width of the type or more gives 0, or -1 for a negative number shifted right.
- A shift's count has the type of the number shifted.

Checked arithmetic is a method that returns `T?`: `None` where the operator would wrap. `big.CheckedAdd(1)`, `CheckedSub` and `CheckedMul` are on every integer type. [Option and Result](/book/08-option-result/) covers `T?`.

Every integer type also has `Clamp(lo, hi)`. The signed ones have `Abs()`, whose minimum stays itself, as the arithmetic wraps.

## Floats

- A float converted to an integer type drops its fraction.
- A float past the type's range gives the nearest end of it: `u8(300.7)` is 255, and `u8(-5.5)` is 0.
- A float that is not a number gives 0.
- Float arithmetic rounds each operation on its own, so a program prints the same digits on every processor.
