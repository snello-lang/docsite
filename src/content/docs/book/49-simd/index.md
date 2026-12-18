---
title: "49. Vectors: simd"
description: "A processor can do one thing to many numbers at once."
---
A processor can do one thing to many numbers at once. Its vector registers hold 16 bytes, and one instruction compares sixteen bytes with sixteen others, adds four 32-bit integers to four others, or looks sixteen bytes up in a table of sixteen. A loop over bytes written that way runs several times faster than the same loop a byte at a time. Searching text for a byte, checking that bytes are UTF-8, turning bytes into hexadecimal or base64 and back: this is the work vectors are for, and the package `simd` gives them to a Snello program, on every processor Snello builds for.

```snello ignore
import "simd"

needle := simd.Vector<u8, 16>.Splat('\n')
block := simd.Vector<u8, 16>.Load(text, at) ?? break
if first := block.Equal(needle).FirstSet() {
	return Some(at + first)
}
```

Most code needs none of this. A loop over a slice that does arithmetic on each element is often turned into vector instructions by the compiler on its own, and a loop that reads a few hundred bytes is fast enough either way. Reach for `simd` when a loop over many bytes is the hot path of a program and a profile shows it, and when the loop does what the compiler cannot find on its own: stop at the first match, look bytes up in a table, or check many conditions at once.
