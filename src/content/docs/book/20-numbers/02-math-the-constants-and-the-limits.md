---
title: "20.2. math: the constants and the limits"
description: "The constants Pi, E and Ln2, and the limits of the number types, each typed as the type it is the limit of."
---
`Pi`, `E` and `Ln2` are `f64`s. The limits each have the type they are the limit of:

| Constants | Type |
|---|---|
| `MaxInt`, `MinInt` | `int` |
| `MaxInt8`, `MinInt8` to `MaxInt64`, `MinInt64` | `i8` to `i64` |
| `MaxUint`, `MaxUint8` to `MaxUint64` | `uint`, `u8` to `u64` |
| `MaxFloat64`, `SmallestNonzeroFloat64` | `f64`: the largest finite value and the smallest above zero |
| `MaxFloat32`, `SmallestNonzeroFloat32` | `f32` |

```snello title="limits.snello"
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# func main() {
var top u8 = math.MaxUint8     // 255
top += 1                       // 0: integer arithmetic wraps
total := int(math.MaxInt32) + 1   // 2147483648: converted first, so the sum is an int's
# 	fmt.Println(top, total)
# }
```

```text
0 2147483648
```

A typed limit compares and assigns to a value of its own type with no conversion. It needs one beside a value of another type, as any two number types do, as [Numbers](/book/03-basics/04-numbers/#literals-and-conversions) shows. A sum that must not wrap is `CheckedAdd`, in [Overflow and shifts](/book/03-basics/04-numbers/#overflow-and-shifts).
