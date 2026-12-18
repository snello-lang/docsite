---
title: "49. Vectors: simd"
description: "The simd package lets a Snello program do one thing to many numbers at once, with the processor's vector registers, on every processor Snello builds for."
---
A processor can do one thing to many numbers at once. Its vector registers hold 16 bytes, and one instruction can:

- compare sixteen bytes with sixteen others;
- add four 32-bit integers to four others;
- look sixteen bytes up in a table of sixteen.

A loop over bytes written that way runs several times faster than the same loop a byte at a time. This is the work vectors are for: searching text for a byte, checking that bytes are UTF-8, turning bytes into hexadecimal or base64 and back. The package `simd` gives vectors to a Snello program, on every processor Snello builds for.

```snello
# package main
#
import "simd"

# func find(text ref []u8) int? {
# 	at := 0
needle := simd.Vector<u8, 16>.Splat('\n')
# 	for at+16 <= len(text) {
block := simd.Vector<u8, 16>.Load(text, at) ?? break
if first := block.Equal(needle).FirstSet() {
	return Some(at + first)
}
# 		at += 16
# 	}
#
# 	return None
# }
#
# func main() {
# 	text := []u8("the first line of text\nand the second one")
# 	_ = find(ref text)
# }
```

Most code needs none of this. The compiler often turns a loop over a slice that does arithmetic on each element into vector instructions on its own, and a loop that reads a few hundred bytes is fast enough either way. Reach for `simd` when both hold:

- a loop over many bytes is the hot path of a program, and a profile shows it;
- the loop does what the compiler cannot find on its own: stop at the first match, look bytes up in a table, or check many conditions at once.

This chapter shows the vector types, how to make and read a vector, its arithmetic and masks, a search and a table lookup written with them, how to write a fast loop, and what each processor does.

The reasoning behind the package is in the design note [SIMD vector types](https://github.com/snello-lang/snello/blob/main/_docs/design/21-simd.md).
