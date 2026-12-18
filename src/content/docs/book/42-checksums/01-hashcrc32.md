---
title: "42.1. hash/crc32"
description: "hash/crc32 computes the CRC-32 of bytes by the IEEE or the Castagnoli polynomial, at once or over a stream through a Digest."
---
`hash/crc32` computes a CRC-32 by either of the two polynomials in use:

```snello title="crc32.snello"
# package main
#
import "hash/crc32"

# func main() {
# 	data := []byte("123456789")
sum := crc32.ChecksumIEEE(data)                     // zip's, PNG's, Ethernet's
iscsi := crc32.Checksum(data, crc32.Castagnoli)    // iSCSI's, ext4's, SCTP's
# 	_ = sum
# 	_ = iscsi
# }
```

A CRC-32 is the remainder of the bytes, read as a long polynomial, divided by a fixed polynomial of degree 32. It catches every run of changed bits up to 32 long, and almost every other change.

The two polynomials are the values of `crc32.Polynomial`:

| Polynomial | Carried by |
|---|---|
| `IEEE` | zip, gzip, PNG and Ethernet |
| `Castagnoli` | iSCSI, SCTP, ext4 and many newer formats |

A format names its polynomial: read its specification and use that one.

| Function | What it returns |
|---|---|
| `ChecksumIEEE(data)` | the CRC-32 of `data` by the IEEE polynomial |
| `Checksum(data, polynomial)` | the CRC-32 of `data` by either polynomial |
| `Update(crc, polynomial, data)` | the CRC-32 of the bytes `crc` is the checksum of, followed by `data` |
| `New(polynomial)` | a `Digest` of no bytes, to write to |

## Checking a stream

A `Digest` is an `io.Writer`, so a stream is checked as it is read, without holding it in memory:

```snello title="digest.snello"
# package main
#
# import (
# 	"hash/crc32"
# 	"io"
# 	"strings"
# )
#
# func corrupt(name ref string) io.Error {
# 	return io.NewError("check", name.Clone(), "checksum mismatch", io.Other)
# }
#
# func check(name ref string, expected u32) Result<(), io.Error> {
# 	file := strings.NewReader("123456789")
d := crc32.New(crc32.IEEE)
io.Copy(mut d, mut file)?
if d.Sum32() != expected {
	return Err(corrupt(name))
}
#
# 	return Ok(())
# }
#
# func main() {
# 	check("digits.txt", 0xcbf43926).Expect("check")
# }
```

- `Sum32` gives the checksum of what was written so far and leaves the digest as it was, so more can follow.
- `Reset` starts again from no bytes.
- A digest is a plain value: a copy goes on from where it was made.
- The checksum of bytes written in pieces, through a digest or `Update`, is the checksum of the same bytes at once.

## How it is computed

The package uses the processor's own instructions where it has them. The answer is the same whichever way it takes.

| Processor | How |
|---|---|
| arm64: every Apple processor, and almost every Linux and Windows machine | the CRC instructions, for both polynomials; three chains of them side by side on a buffer of 504 bytes or more, which the processor overlaps |
| x86-64 with SSE4.2: every machine of the last fifteen years | for Castagnoli's polynomial, the CRC instruction, three chains side by side as on arm64; for the IEEE polynomial, which has no instruction, carry-less multiplication from 64 bytes up |
| any other processor | eight bytes a step through eight tables |

On an Apple M1 (macOS 27.2.1, Go 1.27.4), 64 KB takes 2.7 µs by either polynomial, about 24 GB a second. Go's `hash/crc32` takes 7.7 µs.
