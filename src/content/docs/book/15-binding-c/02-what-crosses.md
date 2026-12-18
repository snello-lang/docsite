---
title: "15.2. What crosses"
description: "The Snello types that cross to C and the C types they arrive as, with nothing converted on the way, and what is refused."
---
The values that cross are the ones the runtime passes already, in the form the runtime header `snello.h` gives them. Nothing is converted on the way:

| Snello | C | How |
|---|---|---|
| `int`, `uint`, the sized integers, `byte` | `sn_int`, `sn_uint`, `int32_t`, `uint8_t`, and so on | by value |
| `f64`, `f32`, `bool` | `double`, `float`, `bool` | by value |
| `ref string` | `sn_string` | a view of the bytes, pointer and length, for the call |
| `ref []byte` | `sn_slice_u8` | a view of the bytes |
| `mut []byte` | `sn_slice_u8 *` | a buffer C fills within its capacity, setting its length |
| `mut int`, `mut bool`, any `mut` number | `sn_int *`, `bool *` | an out-parameter: a count, an error code, a yes |

Everything else is refused where the function is declared, with its type named: `cannot cross to C: map[string]int, in parameter counts`. These do not cross: a struct, a pointer, a slice of anything but bytes, a map, an owned `string`, an option, a result, a tuple, a closure, a trait value or a type parameter.

A library that needs more converts on the Snello side, around the binding, where the ownership rules hold.

Declarations of functions that cross look like this:

```snello ignore
// Sum adds the bytes of xs, which C reads as a view.
func Sum(xs ref []byte) int

// Fill writes b over the whole room of buf and returns how many bytes it wrote.
func Fill(buf mut []byte, b byte) int

// Parse reads a decimal number from s into n and reports whether s was one.
func Parse(s ref string, n mut int) bool
```
