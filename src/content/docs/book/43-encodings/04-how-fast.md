---
title: "43.4. How fast"
description: "How fast encoding/hex, encoding/base64 and encoding/binary are against Go's packages, measured on an Apple M1."
---
These times were measured on an Apple M1, 8 cores, 16 GB, macOS 27.2.1, Snello with Apple clang 21.0.0, against Go 1.27.4's packages:

| | Snello | Go |
|---|---|---|
| hex, encode 16 KB | 1.14 µs | 12.5 µs |
| hex, decode 32 KB of digits | 1.99 µs | 13.6 µs |
| base64, encode 8 KB | 1.23 µs | 4.1 µs |
| base64, decode 8 KB | 2.13 µs | 4.2 µs |
| binary, encode a 65-byte struct | 52 ns | 168 ns |
| binary, decode a 65-byte struct | 48 ns | 208 ns |
| varint of 1 byte | 4.1 ns | 5.6 ns |
| varint of 3 bytes | 5.4 ns | 6.6 ns |
| varint of 10 bytes | 9.1 ns | 9.4 ns |

A struct is three to four times faster because the compiler writes the code for each type: a read of each field in turn, with the sizes as constants. Go's `binary.Read` walks a description of the type on every call.
