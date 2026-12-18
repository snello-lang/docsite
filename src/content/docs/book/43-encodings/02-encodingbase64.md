---
title: "43.2. encoding/base64"
description: "Base64 writes three bytes as four characters of an alphabet of 64."
---
```snello ignore
import "encoding/base64"

token := base64.RawURL.EncodeToString(ref bytes)
data := base64.Std.DecodeString(ref text)?
```

Base64 writes three bytes as four characters of an alphabet of 64. RFC 4648 gives two alphabets, and each comes padded or not:

| Encoding | Alphabet | Last group | Used by |
|---|---|---|---|
| `Std` | `A`–`Z`, `a`–`z`, `0`–`9`, `+`, `/` | padded with `=` | MIME, PEM, most formats |
| `URL` | `-` and `_` for `+` and `/` | padded | URLs and file names |
| `RawStd` | as `Std` | short, no `=` | |
| `RawURL` | as `URL` | short, no `=` | JSON Web Tokens |

`NewEncoding(alphabet)` makes another, `WithPadding('*')` and `WithoutPadding()` change the padding, and the methods are those of `encoding/hex`: `EncodeToString`, `DecodeString`, `Append...`, `Encode` and `Decode` into a buffer, `EncodedLen` and `DecodedLen`, and `NewEncoder` and `NewDecoder` over a stream. An `Encoder` holds the last bytes until they make a group, so it is closed when the bytes end, which writes the last group:

```snello ignore
enc := base64.NewEncoder(base64.Std, mut out)
io.Copy(mut enc, mut f)?
enc.Close()?
```

**Decoding is strict**, so that bytes have one text. A byte outside the alphabet is refused, whitespace included; so is padding missing, misplaced or written on a `Raw` encoding; and so is a last character that carries bits its group does not use. `Zh==` and `Zg==` would both read as `f` if those bits were passed over, and RFC 4648 asks encoders to write them as zeros so that a text is the only one for its bytes. Text cut into lines, as MIME and PEM cut it, says so where it is read:

```snello ignore
mime := base64.Std.Ignoring("\r\n") ?? return
body := mime.DecodeString(ref text)?
```

Every error has a kind and the offset of the byte at fault: `InvalidByte`, `Length`, `Padding`, `NonZeroPadBits`, `ShortBuffer`.
