---
title: "B.23. Chapter 43: Bytes as text and as layouts"
description: "Unchanged: the bytes, every hex and base64 text and every layout and varint Go's packages write for the same values."
---
Unchanged: the bytes, every hex and base64 text and every layout and varint Go's packages write for the same values.

| In Go | In Snello |
|---|---|
| `hex.Encode(dst, src)` and `base64.StdEncoding.Encode(dst, src)` panic when `dst` is short | `Encode` returns `None`, writing nothing; `Decode` an error of kind `ShortBuffer` |
| `hex.InvalidByteError` says which byte, not where | `hex.Error` has the `Offset` and the `Byte` |
| `base64.StdEncoding` reads non-zero pad bits, `Zh==` as `f`, unless `.Strict()`, and passes over `\r\n` even then | strict by default: those bits, whitespace and wrong padding are errors with their offset; `base64.Std.Ignoring("\r\n")` reads text in lines |
| `base64.StdEncoding`, `URLEncoding`, `RawStdEncoding`, `RawURLEncoding` | `base64.Std`, `URL`, `RawStd`, `RawURL` |
| `binary.BigEndian.Uint32(b)` panics on a short slice | returns `None`; `PutUint32` returns `false` and writes nothing |
| `binary.ByteOrder`, an interface value | `binary.Order`, an enum, `BigEndian` and `LittleEndian` |
| `binary.Read(r, order, &v)` reads through reflection when it runs, and returns `io.EOF` at the end | `binary.Read(mut r, order, mut v)` runs code the compiler wrote for the type, three to four times faster, and returns `false` at the end |
| `binary.Read` into a struct of any fields, `int` refused when it runs | only types with a zero value can be read into; `int`, a string or a slice field is refused when the program is compiled |
| a `bool` read from any non-zero byte as `true` | `1` or `0`, any other byte an error |
| `binary.Uvarint(b)` returns `n == 0` for too short and `n < 0` for overflow; `PutUvarint` panics on a short buffer | `Uvarint(ref b)?` returns the value and its length or an error; `AppendUvarint` grows its slice and has no `Put` form |
| `binary.ReadUvarint(r)` on an `io.ByteReader` | `ReadUvarint(mut r)` on any `io.Reader`, `None` at a clean end |
