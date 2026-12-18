---
title: "49.6. Tables"
description: "Shuffle looks every lane of a vector of indices up in a table of sixteen bytes, an index past 15 giving 0."
---
`Shuffle` looks every lane of a vector of indices up in a table of sixteen bytes, an index past 15 giving 0. Sixteen values become sixteen digits, letters or classes at once. `Interleave` takes the lanes of two vectors in turn, and `Deinterleave` takes them apart again. With the two, sixteen bytes become their thirty-two hexadecimal digits:

```snello ignore
digits := simd.Vector<u8, 16>.FromArray([16]u8{'0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f'})
low := simd.Vector<u8, 16>.Splat(0x0f)
for at := 0; at+16 <= len(src); at += 16 {
	bytes := simd.Vector<u8, 16>.Load(src, at) ?? break
	high := digits.Shuffle(bytes.ShiftRight(4))
	first, second := high.Interleave(digits.Shuffle(bytes.And(low)))
	_ = first.Store(mut out, 2*at)
	_ = second.Store(mut out, 2*at+16)
}
```

`encoding/hex` is written this way. On an Apple M1 (8 cores, 16 GB, macOS 27.2.1, Apple clang 21.0.0, Go 1.27.4) it encodes 16 KB in 1.14 µs, where it took 5.25 through a table of digits a byte at a time and Go's `encoding/hex` takes 12.5, and decodes 32 KB of digits in 1.99 µs, where Go takes 13.6.

`Shuffle` is for vectors of sixteen bytes; on any other vector the program is refused where it is compiled, at the line that calls it.

`As` reads the same bits as other lanes, the first lane's bytes the lowest: sixteen bytes as four 32-bit lanes, or a float's bits as an integer's. The lanes asked for fill as many bits as the vector has, and a program that asks for others is refused where it is compiled, at the line that calls it.
