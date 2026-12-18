---
title: "43.1. encoding/hex"
description: "encoding/hex writes each byte as two lowercase digits and reads either case, into strings, buffers or streams, and dumps bytes as hexdump -C does."
---
`encoding/hex` writes each byte as two digits, in lowercase, and reads them in either case:

```snello title="hex.snello"
# package main
#
import "encoding/hex"

# func run() Result<(), hex.Error> {
# 	digest := hex.DecodeString("9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08")?
text := hex.EncodeToString(ref digest)        // "9f86d081884c7d65..."
key := hex.DecodeString(ref text)?
# 	_ = key
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("hex")
# }
```

A byte that is no digit, a space included, is an `Error`. Its `Offset` says where, and its `Byte` says which. An odd number of digits ends one short.

```snello title="invalid.snello"
# package main
#
# import (
# 	"encoding/hex"
# 	"fmt"
# )
#
# func use(bytes []byte) {
# 	_ = bytes
# }
#
# func main() {
match hex.DecodeString("00 1") {
	Ok(bytes) => use(bytes),
	Err(e) => fmt.Println(e),   // encoding/hex: invalid byte 0x20 at offset 2
}
# }
```

```text
encoding/hex: invalid byte 0x20 at offset 2
```

## The functions

| Function | What it does |
|---|---|
| `EncodeToString(src)`, `DecodeString(s)` | to a new string, and from one |
| `AppendEncode(mut dst, src)`, `AppendDecode(mut dst, src)` | after what `dst` holds, growing it |
| `Encode(mut dst, src)`, `Decode(mut dst, src)` | into a buffer, a stack array among them; `None` or `ShortBuffer` when it is too short |
| `EncodedLen(n)`, `DecodedLen(n)` | `2*n` and `n/2` |
| `Dump(data)` | the view `hexdump -C` prints |
| `NewEncoder(mut w)`, `NewDecoder(mut r)`, `NewDumper(mut w)` | the same over a stream |

A stream `Decoder`, of hex or of base64, gives the bytes before a fault first. Then it gives the error, on that read and on every read after it, so a caller never takes a fault for a clean end.

## A dump

`Dump` shows bytes for a person. Each line holds an offset, sixteen bytes in hex, and the same bytes as text:

```text
00000000  53 6e 65 6c 6c 6f 20 69  73 20 61 20 63 6f 6d 70  |Snello is a comp|
00000010  69 6c 65 64 2e                                    |iled.|
```
