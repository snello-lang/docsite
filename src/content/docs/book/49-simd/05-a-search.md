---
title: "49.5. A search"
description: "A search for the first line break in a text, sixteen bytes a step, whose last step overlaps the one before."
---
This function finds the first line break in a text, sixteen bytes a step. The last step loads the last sixteen bytes again, overlapping the step before, and shifts away the lanes already looked at. So no byte is looked at by a loop of its own unless the whole text is shorter than sixteen bytes:

```snello
# package main
#
# import (
# 	"math/bits"
# 	"simd"
# )
#
func lineBreak(text ref []u8) int? {
	needle := simd.Vector<u8, 16>.Splat('\n')
	at := 0
	for at+16 <= len(text) {
		block := simd.Vector<u8, 16>.Load(text, at) ?? break
		if first := block.Equal(needle).FirstSet() {
			return Some(at + first)
		}

		at += 16
	}

	if at < len(text) && len(text) >= 16 {
		last := simd.Vector<u8, 16>.Load(text, len(text)-16) ?? return None
		found := last.Equal(needle).ToBits() >> u64(at-(len(text)-16))
		if found != 0 {
			return Some(at + bits.TrailingZeros64(found))
		}

		return None
	}

	for i := at; i < len(text); i++ {
		if text[i] == '\n' {
			return Some(i)
		}
	}

	return None
}
#
# func main() {
# 	_ = lineBreak(ref []u8("a line that is longer than sixteen\nbytes"))
# }
```

A text of 8 to 15 bytes is read just as fast with two half vectors, `Vector<u8, 8>`, one at its start and one at its end.
