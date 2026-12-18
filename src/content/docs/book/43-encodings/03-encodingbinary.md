---
title: "43.3. encoding/binary"
description: "A file format or a protocol says in which order a number's bytes come: BigEndian, the high byte first, network order; LittleEndian, the low byte first, as…"
---
```snello ignore
import "encoding/binary"

struct Header {
	Magic   [4]u8
	Version u16
	_       u16    // reserved
	Length  u32
}

var h Header
binary.Read(mut f, binary.BigEndian, mut h)?
if h.Version != 1 {
	return Err(unsupported(h.Version))
}
```

A file format or a protocol says in which order a number's bytes come: `BigEndian`, the high byte first, network order; `LittleEndian`, the low byte first, as the processor holds it. The order is a value, `binary.Order`, so a format that names its order in its own header is read the same way. `NativeEndian` is the processor's, for data that never leaves the machine.

**One number** is read from a slice and written into one by the order's methods, for 16, 32 and 64 bits:

```snello ignore
length := binary.BigEndian.Uint32(packet[4:]) ?? return Err(short())   // None when fewer than 4 bytes
binary.LittleEndian.PutUint16(mut buf, 7)                                // false, writing nothing, when too short
binary.BigEndian.AppendUint64(mut out, id)
```

**A whole value** of a fixed size, a number of a stated width, a float, a `bool`, or an array or a struct of them, is laid out field after field in the order the fields are declared, with nothing between:

| Function | What it does |
|---|---|
| `Read(mut r, order, mut v)`, `Write(mut w, order, ref v)` | over a stream; `Read` gives `false` when the input ends before the value begins |
| `Decode(ref buf, order, mut v)`, `Encode(mut buf, order, ref v)`, `Append(mut buf, order, ref v)` | over bytes |
| `Size<T>()` | the bytes a `T` takes |

A blank field, `_ u16` or `_ [6]u8`, is a format's reserved bytes: written as zeros and passed over when read. A `bool` is one byte, `1` or `0`, and any other byte is an error, so a byte has one reading. `int` and `uint` are refused, since a format states its widths: write `i64` or `u64`. A string, a slice, an option or an enum has no fixed size and is refused where the function is used with it, naming the field.

`Read` fills a value the caller made. Only a type with a zero value can be made with `var`, so only plain data can be read into: a struct that owns a file, a lock or a pointer is refused where it is declared, and no byte from a file ever stands in for something the program owns.

**Variable-length integers**, varints, take one byte for a small number and up to ten for a large one, seven bits a byte, as protobuf, WebAssembly and many formats write them:

```snello ignore
binary.AppendUvarint(mut out, 300)        // ac 02
binary.AppendVarint(mut out, -1)          // 01, by ZigZag: 0, -1, 1, -2 are 0, 1, 2, 3
length, n := binary.Uvarint(ref buf)?     // the value and the bytes it took
next := binary.ReadUvarint(mut r)? ?? break
```

Input that ends inside a varint is `UnexpectedEOF`; one longer than ten bytes, or whose tenth byte is above 1, overflows 64 bits and is refused, where some readers drop the extra bits and read another number. A varint padded within ten bytes, `81 00` for 1, is read, as every library reads it.
