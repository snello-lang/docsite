---
title: "42.1. hash/crc32"
description: "A CRC-32 is the remainder of the bytes, read as a long polynomial, divided by a fixed one of degree 32, and it catches every run of changed bits up to 32…"
---
```snello ignore
import "hash/crc32"

sum := crc32.ChecksumIEEE(data)                     // zip's, PNG's, Ethernet's
iscsi := crc32.Checksum(data, crc32.Castagnoli)    // iSCSI's, ext4's, SCTP's
```

A CRC-32 is the remainder of the bytes, read as a long polynomial, divided by a fixed one of degree 32, and it catches every run of changed bits up to 32 long and almost every other change. Two polynomials are in use and both are here, as the values of `crc32.Polynomial`: `IEEE`, the one zip, gzip, PNG and Ethernet carry, and `Castagnoli`, the one iSCSI, SCTP, ext4 and many newer formats carry. A format names its polynomial; read its specification and use that one.

| Function | What it returns |
|---|---|
| `ChecksumIEEE(data)` | the CRC-32 of `data` by the IEEE polynomial |
| `Checksum(data, polynomial)` | the CRC-32 of `data` by either polynomial |
| `Update(crc, polynomial, data)` | the CRC-32 of the bytes `crc` is the checksum of, followed by `data` |
| `New(polynomial)` | a `Digest` of no bytes, to write to |

A `Digest` is an `io.Writer`, so a stream is checked as it is read, without holding it in memory:

```snello ignore
d := crc32.New(crc32.IEEE)
io.Copy(mut d, mut file)?
if d.Sum32() != expected {
	return Err(corrupt(name))
}
```

`Sum32` gives the checksum of what was written so far and leaves the digest as it was, so more can follow; `Reset` starts again from no bytes. A digest is a plain value: a copy goes on from where it was made. The checksum of bytes written in pieces, through a digest or `Update`, is the checksum of the same bytes at once.

The package computes the checksum with the processor's own instructions where it has them, and the answer is the same whichever way it takes:

- **arm64**, every Apple processor and almost every Linux and Windows machine: the CRC instructions, for both polynomials, three chains of them side by side on a buffer of 504 bytes or more, which the processor overlaps.
- **x86-64** with SSE4.2, every machine of the last fifteen years: the CRC instruction for Castagnoli's polynomial, three chains side by side as on arm64; and for the IEEE polynomial, which has no instruction, carry-less multiplication from 64 bytes up.
- **Any other processor:** eight bytes a step through eight tables.

On an Apple M1 (macOS 27.2.1, Go 1.27.4), 64 KB takes 2.7 µs by either polynomial, about 24 GB a second, where Go's `hash/crc32` takes 7.7.
