---
title: "43.3. encoding/binary"
description: "encoding/binary reads and writes numbers, and arrays and structs of them, in a stated byte order, and variable-length integers as protobuf writes them."
---
`encoding/binary` reads a layout into a value and writes a value as a layout. Here it reads a file's header into a struct:

```snello title="header.snello"
# package main
#
import "encoding/binary"

# import (
# 	"fmt"
# 	"io"
# 	"strings"
# )
#
struct Header {
	Magic   [4]u8
	Version u16
	_       u16    // reserved
	Length  u32
}

# func unsupported(version u16) io.Error {
# 	return io.NewError("read", "header", fmt.Sprintf("unsupported version %d", version), io.Other)
# }
#
# func run() Result<(), io.Error> {
# 	f := strings.NewReader("SNLO\x00\x01\x00\x00\x00\x00\x00\x10")
var h Header
binary.Read(mut f, binary.BigEndian, mut h)?
if h.Version != 1 {
	return Err(unsupported(h.Version))
}
#
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("header")
# }
```

## Byte order

A file format or a protocol says in which order a number's bytes come:

| Order | Bytes |
|---|---|
| `BigEndian` | the high byte first, network order |
| `LittleEndian` | the low byte first, as the processor holds it |
| `NativeEndian` | the processor's, for data that never leaves the machine |

The order is a value, `binary.Order`, so a format that names its order in its own header is read the same way.

## One number

One number is read from a slice and written into one by the order's methods, for 16, 32 and 64 bits:

```snello title="numbers.snello"
# package main
#
# import (
# 	"encoding/binary"
# 	"io"
# )
#
# func short() io.Error {
# 	return io.NewError("read", "packet", "short packet", io.UnexpectedEOF)
# }
#
# func run() Result<(), io.Error> {
# 	packet := []byte{1, 2, 3, 4, 0, 0, 1, 0}
# 	buf := make([]byte, 2)
# 	out := make([]byte, 0)
# 	id := u64(7)
length := binary.BigEndian.Uint32(packet[4:]) ?? return Err(short())   // None when fewer than 4 bytes
binary.LittleEndian.PutUint16(mut buf, 7)                                // false, writing nothing, when too short
binary.BigEndian.AppendUint64(mut out, id)
# 	_ = length
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("numbers")
# }
```

## A whole value

A whole value of a fixed size is laid out field after field, in the order the fields are declared, with nothing between. A value of a fixed size is a number of a stated width, a float, a `bool`, or an array or a struct of them.

| Function | What it does |
|---|---|
| `Read(mut r, order, mut v)`, `Write(mut w, order, ref v)` | over a stream; `Read` gives `false` when the input ends before the value begins |
| `Decode(ref buf, order, mut v)`, `Encode(mut buf, order, ref v)`, `Append(mut buf, order, ref v)` | over bytes |
| `Size<T>()` | the bytes a `T` takes |

The fields follow these rules:

- A blank field, `_ u16` or `_ [6]u8`, is a format's reserved bytes: written as zeros, and passed over when read.
- A `bool` is one byte, `1` or `0`. Any other byte is an error, so a byte has one reading.
- `int` and `uint` are refused, since a format states its widths: write `i64` or `u64`.
- A string, a slice, an option or an enum has no fixed size. It is refused where the function is used with it, and the message names the field.

`Read` fills a value the caller made. Only a type with a zero value can be made with `var`, so only plain data can be read into. A struct that owns a file, a lock or a pointer is refused where it is declared. So no byte from a file ever stands in for something the program owns.

## Variable-length integers

Variable-length integers, varints, take one byte for a small number and up to ten for a large one, seven bits a byte. Protobuf, WebAssembly and many formats write them:

```snello title="varints.snello"
# package main
#
# import (
# 	"encoding/binary"
# 	"io"
# 	"strings"
# )
#
# func run() Result<(), io.Error> {
# 	out := make([]byte, 0)
# 	r := strings.NewReader("\xac\x02\x01")
binary.AppendUvarint(mut out, 300)        // ac 02
binary.AppendVarint(mut out, -1)          // 01, by ZigZag: 0, -1, 1, -2 are 0, 1, 2, 3
# 	buf := out.Clone()
length, n := binary.Uvarint(ref buf)?     // the value and the bytes it took
# 	_ = length
# 	_ = n
# 	for {
next := binary.ReadUvarint(mut r)? ?? break
# 		_ = next
# 	}
#
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("varints")
# }
```

When a varint is read:

- Input that ends inside it is `UnexpectedEOF`.
- One longer than ten bytes, or whose tenth byte is above 1, overflows 64 bits and is refused, where some readers drop the extra bits and read another number.
- One padded within ten bytes, `81 00` for 1, is read, as every library reads it.
