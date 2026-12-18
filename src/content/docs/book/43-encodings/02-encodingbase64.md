---
title: "43.2. encoding/base64"
description: "encoding/base64 writes three bytes as four characters in RFC 4648's alphabets, padded or not, and decodes strictly, so that bytes have one text."
---
Base64 writes three bytes as four characters of an alphabet of 64:

```snello title="base64.snello"
# package main
#
import "encoding/base64"

# func run() Result<(), base64.Error> {
# 	bytes := []byte("hello?>")
# 	text := "aGVsbG8/Pg=="
token := base64.RawURL.EncodeToString(ref bytes)
data := base64.Std.DecodeString(ref text)?
# 	_ = token
# 	_ = data
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("base64")
# }
```

RFC 4648 gives two alphabets, and each comes padded or not:

| Encoding | Alphabet | Last group | Used by |
|---|---|---|---|
| `Std` | `A`–`Z`, `a`–`z`, `0`–`9`, `+`, `/` | padded with `=` | MIME, PEM, most formats |
| `URL` | `-` and `_` for `+` and `/` | padded | URLs and file names |
| `RawStd` | as `Std` | short, no `=` | |
| `RawURL` | as `URL` | short, no `=` | JSON Web Tokens |

`NewEncoding(alphabet)` makes another encoding. `WithPadding('*')` and `WithoutPadding()` change the padding.

## The methods

The methods are those of `encoding/hex`:

- `EncodeToString` and `DecodeString`;
- `AppendEncode` and `AppendDecode`;
- `Encode` and `Decode`, into a buffer;
- `EncodedLen` and `DecodedLen`;
- `NewEncoder` and `NewDecoder`, over a stream.

An `Encoder` holds the last bytes until they make a group. So you close it when the bytes end, which writes the last group:

```snello title="encoder.snello"
# package main
#
# import (
# 	"encoding/base64"
# 	"io"
# 	"os"
# 	"strings"
# )
#
# func run() Result<(), io.Error> {
# 	f := strings.NewReader("hello")
# 	out := os.Stdout()
enc := base64.NewEncoder(base64.Std, mut out)
io.Copy(mut enc, mut f)?
enc.Close()?
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("encode")
# }
```

## Decoding is strict

Decoding is strict, so that bytes have one text. It refuses:

- a byte outside the alphabet, whitespace included;
- padding missing, misplaced, or written on a `Raw` encoding;
- a last character that carries bits its group does not use.

`Zh==` and `Zg==` would both read as `f` if those bits were passed over. RFC 4648 asks encoders to write them as zeros, so that a text is the only one for its bytes.

Text cut into lines, as MIME and PEM cut it, says so where it is read:

```snello title="mime.snello"
# package main
#
# import "encoding/base64"
#
# func run() Result<(), base64.Error> {
# 	text := "aGVs\r\nbG8="
mime := base64.Std.Ignoring("\r\n") ?? return Ok(())
body := mime.DecodeString(ref text)?
# 	_ = body
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("decode")
# }
```

Every error has a kind and the offset of the byte at fault: `InvalidByte`, `Length`, `Padding`, `NonZeroPadBits`, `ShortBuffer`.
