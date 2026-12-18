---
title: "43.1. encoding/hex"
description: "Each byte is two digits, written in lowercase and read in either case."
---
```snello ignore
import "encoding/hex"

text := hex.EncodeToString(ref digest)        // "9f86d081884c7d65..."
key := hex.DecodeString(ref text)?
```

Each byte is two digits, written in lowercase and read in either case. A byte that is no digit, a space included, is an `Error` whose `Offset` says where and whose `Byte` says which; an odd number of digits ends one short:

```snello ignore
match hex.DecodeString("00 1") {
	Ok(bytes) => use(bytes),
	Err(e) => fmt.Println(e),   // encoding/hex: invalid byte 0x20 at offset 2
}
```

| Function | What it does |
|---|---|
| `EncodeToString(src)`, `DecodeString(s)` | to a new string, and from one |
| `AppendEncode(mut dst, src)`, `AppendDecode(mut dst, src)` | after what `dst` holds, growing it |
| `Encode(mut dst, src)`, `Decode(mut dst, src)` | into a buffer, a stack array among them; `None` or `ShortBuffer` when it is too short |
| `EncodedLen(n)`, `DecodedLen(n)` | `2*n` and `n/2` |
| `Dump(data)` | the view `hexdump -C` prints |
| `NewEncoder(mut w)`, `NewDecoder(mut r)`, `NewDumper(mut w)` | the same over a stream |

A stream `Decoder`, of hex or of base64, gives the bytes before a fault first, then the error on that read and on every read after it, so a caller never takes a fault for a clean end.

`Dump` shows bytes for a person: an offset, sixteen bytes in hex, the same bytes as text.

```
00000000  53 6e 65 6c 6c 6f 20 69  73 20 61 20 63 6f 6d 70  |Snello is a comp|
00000010  69 6c 65 64 2e                                    |iled.|
```
