---
title: "20.3. math/bits"
description: "math/bits counts, rotates and reverses the bits of an unsigned integer, and does arithmetic on two words at once."
---
`math/bits` has seven operations on the bits of an unsigned integer. Each is there for `uint` and, with the width in its name, for `u8`, `u16`, `u32` and `u64`. `ReverseBytes` has no `u8` form, since one byte has no order to reverse.

| Function | What it returns |
|---|---|
| `LeadingZeros(x)` | the zero bits above the highest one bit |
| `TrailingZeros(x)` | the zero bits below the lowest one bit |
| `OnesCount(x)` | the one bits |
| `Len(x)` | the bits needed to write `x` |
| `RotateLeft(x, k)` | `x` turned left by `k` bits, the bits leaving at the top coming back at the bottom |
| `Reverse(x)` | `x` with its bits in the opposite order |
| `ReverseBytes(x)` | `x` with its bytes in the opposite order, for `uint`, `u16`, `u32` and `u64`: the other byte order |

```snello title="bits.snello"
# package main
#
# import (
# 	"fmt"
# 	"math/bits"
# )
#
# func main() {
var board u64 = 0x00ff00000000ff00
fmt.Println(bits.OnesCount64(board), bits.TrailingZeros64(board), bits.Len64(board))   // 16 8 56

var row u8 = 0b00010110
fmt.Println(bits.Reverse8(row), bits.RotateLeft8(row, 3), bits.LeadingZeros8(row))     // 104 176 3
# }
```

```text
16 8 56
104 176 3
```

Every one is defined for every argument:

- Zero has as many leading and trailing zeros as the type has bits, so `bits.LeadingZeros8(0)` is 8, and it has a length of zero.
- A rotation by a negative count turns right.
- A count of the width or more turns as the count modulo the width does, so `RotateLeft8(x, 8)` is `x`.

## Two words at once

Four functions work on two words at once, the arithmetic a hash, a checksum or a number of many words is built from:

| Function | What it returns |
|---|---|
| `Add64(x, y, carry)` | the sum and the carry out of it |
| `Sub64(x, y, borrow)` | the difference and the borrow |
| `Mul64(x, y)` | the high and low halves of the 128-bit product |
| `Div64(hi, lo, y)` | the quotient and remainder of a 128-bit number, as an option: `None` for a zero divisor, or a quotient that does not fit 64 bits, where Go's panics |

```snello title="words.snello"
# package main
#
# import (
# 	"fmt"
# 	"math/bits"
# )
#
# func main() {
sum, carry := bits.Add64(1<<63, 1<<63, 0)         // 0 1
hi, lo := bits.Mul64(1<<32, 1<<32)                 // 1 0
quo, rem := bits.Div64(hi, lo+5, 1<<32) ?? return  // 4294967296 5
# 	fmt.Println(sum, carry, hi, lo, quo, rem)
# }
```

```text
0 1 1 0 4294967296 5
```

## What a call costs

A call of one of these is not a call when the program runs. The compiler writes the processor's instruction in its place, in a debug build as in a release build, the two-word operations included.

A function of the package is still a value a program may keep and pass on, `f := bits.OnesCount64`, and a call through the value is an ordinary call.
