---
title: "19.8. The encodings: unicode/utf8 and unicode/utf16"
description: "unicode/utf8 reads and writes runes as UTF-8 bytes, and unicode/utf16 converts text to and from UTF-16 units and bytes."
---
Two packages encode runes: `unicode/utf8` as UTF-8 bytes, and `unicode/utf16` as UTF-16 units and bytes.

## unicode/utf8

`unicode/utf8` reads and writes runes in UTF-8, for a program working with bytes. It is imported by its path and named by its last element, `utf8`:

| Names | What they do |
|---|---|
| `RuneLen(r)` | the bytes the rune takes, one to four, or -1 for a value that is not a code point, a surrogate U+D800 to U+DFFF included |
| `ValidRune(r)` | whether the value is a code point |
| `UTFMax`, `RuneSelf` | 4, the most bytes a rune takes; and `0x80`, below which a byte is the rune it encodes |
| `AppendRune(mut p, r)` | appends the rune's bytes to a byte slice, growing it, and those of `RuneError` for a value that is not a code point |
| `DecodeRune(ref p)`, `DecodeRuneInString(s)` | the first rune and its width |
| `DecodeLastRune`, `DecodeLastRuneInString` | the last rune and its width |
| `Valid`, `ValidString`, `RuneCount`, `RuneCountInString` | check and count without allocating |
| `FullRune`, `FullRuneInString` | whether the bytes begin with a whole rune: false only for a rune cut short, which a reader filling a buffer asks before it decodes |
| `RuneStart(b)` | whether a byte can start a rune |

A byte that starts no valid sequence decodes as `(RuneError, 1)`, and empty input as `(RuneError, 0)`.

```snello title="utf8.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode/utf8"
# )
#
# func main() {
p := []byte{}
utf8.AppendRune(mut p, 'é')
utf8.AppendRune(mut p, 0x1F600)
r, n := utf8.DecodeRune(ref p)
fmt.Println(p, r, n)
// [195 169 240 159 152 128] 233 2
# }
```

```text
[195 169 240 159 152 128] 233 2
```

## unicode/utf16

`unicode/utf16` is the encoding of Windows, Java and JavaScript, for a program that exchanges text with one of them. A rune below U+10000 is one 16-bit unit, and one above it is two, a surrogate pair.

- `Encode(ref runes)` and `Decode(ref units)` convert between `[]rune` and `[]u16`. An unpaired surrogate reads as U+FFFD.
- `AppendRune`, `EncodeRune`, `DecodeRune`, `RuneLen` and `IsSurrogate` work a rune at a time.
- `EncodeBytes(s, order, bom)` and `DecodeBytes(p, order)` go between a string and UTF-16 bytes, in the order `utf16.BigEndian` or `utf16.LittleEndian`. A byte-order mark at the start of the bytes says the order instead, and is dropped.

```snello title="utf16.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode/utf16"
# )
#
# func main() {
units := utf16.Encode(ref "a😀".Runes())
fmt.Println(units, utf16.Decode(ref units))
// [97 55357 56832] [97 128512]
fmt.Println(utf16.EncodeBytes("a😀", utf16.LittleEndian, true), utf16.DecodeBytes(ref []byte{0xFF, 0xFE, 97, 0}, utf16.BigEndian))
// [255 254 97 0 61 216 0 222] a
# }
```

```text
[97 55357 56832] [97 128512]
[255 254 97 0 61 216 0 222] a
```
