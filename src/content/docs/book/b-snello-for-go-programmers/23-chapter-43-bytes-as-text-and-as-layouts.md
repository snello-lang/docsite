---
title: "B.23. Chapter 43: Bytes as text and as layouts"
description: "How Snello's encoding/hex, encoding/base64 and encoding/binary compare with Go's: the same bytes, no panics, strict reading and compiled layouts."
---
This page maps [Bytes as text and as layouts](/book/43-encodings/) onto Go. The bytes are unchanged: every hex and base64 text, every layout and every varint is what Go's packages write for the same values.

## Hex and base64

| In Go | In Snello |
|---|---|
| `hex.Encode(dst, src)` and `base64.StdEncoding.Encode(dst, src)` panic when `dst` is short | `Encode` returns `None`, writing nothing, and `Decode` returns an error of kind `ShortBuffer` |
| `hex.InvalidByteError` says which byte, not where | `hex.Error` has the `Offset` and the `Byte` ([encoding/hex](/book/43-encodings/01-encodinghex/)) |
| `base64.StdEncoding` reads non-zero pad bits, `Zh==` as `f`, unless `.Strict()`, and passes over `\r\n` even then | Strict by default: those bits, whitespace and wrong padding are errors with their offset. `base64.Std.Ignoring("\r\n")` reads text in lines ([encoding/base64](/book/43-encodings/02-encodingbase64/)) |
| `base64.StdEncoding`, `URLEncoding`, `RawStdEncoding`, `RawURLEncoding` | `base64.Std`, `URL`, `RawStd`, `RawURL` |

## Binary

[encoding/binary](/book/43-encodings/03-encodingbinary/) has the full story.

| In Go | In Snello |
|---|---|
| `binary.BigEndian.Uint32(b)` panics on a short slice | It returns `None`, and `PutUint32` returns `false` and writes nothing |
| `binary.ByteOrder`, an interface value | `binary.Order`, an enum: `BigEndian` and `LittleEndian` |
| `binary.Read(r, order, &v)` reads through reflection when it runs, and returns `io.EOF` at the end | `binary.Read(mut r, order, mut v)` runs code the compiler wrote for the type, three to four times faster ([How fast](/book/43-encodings/04-how-fast/)), and returns `false` at the end |
| `binary.Read` into a struct of any fields, with `int` refused when it runs | Only types with a zero value can be read into. An `int`, a string or a slice field is refused when the program is compiled |
| A `bool` read from any non-zero byte as `true` | `1` or `0`, and any other byte is an error |
| `binary.Uvarint(b)` returns `n == 0` for too short and `n < 0` for overflow; `PutUvarint` panics on a short buffer | `Uvarint(ref b)?` returns the value and its length, or an error. `AppendUvarint` grows its slice, and there is no `Put` form |
| `binary.ReadUvarint(r)` on an `io.ByteReader` | `ReadUvarint(mut r)` on any `io.Reader`, with `None` at a clean end |
