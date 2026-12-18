---
title: "49.3. Arithmetic and bits"
description: "Vector arithmetic, the lane-by-lane methods for the least, saturation, bits and shifts, and the reductions that fold lanes into one value."
---
`+`, `-` and `*` work lane by lane, and `-v` negates every lane:

- **An integer lane wraps,** as Snello's integers do: `250 + 10` is `4` in a `u8` lane.
- **`/` divides float lanes.** No processor divides integer lanes, so `/` on them is refused where the program is compiled.
- **`a == b`** is true when every lane of `a` equals the same lane of `b`.

| Method | Each lane |
|---|---|
| `Min`, `Max` | the lesser or the greater of the two, signed or unsigned as the lane type is; of a float and a NaN, the float; of `0.0` and `-0.0`, which are equal, either |
| `AddSaturated`, `SubSaturated` | the sum or the difference, stopping at the lane type's ends: `250 + 10` is `255` in a `u8` lane; for 8- and 16-bit lanes |
| `And`, `Or`, `Xor`, `AndNot`, `Not` | the bits, a float's as its IEEE 754 bits |
| `ShiftLeft(count)`, `ShiftRight(count)` | the bits shifted, zeros in, or the sign for a signed lane shifted right; a count of the width or more gives zero lanes, or every bit the sign; integer lanes alone |

`ReduceSum`, `ReduceMin` and `ReduceMax` fold the lanes into one value:

- A float sum adds the lanes in their order, so a program gives the same sum on every processor.
- The least and the greatest of float lanes pass a NaN over. They are a NaN only when every lane is one.
