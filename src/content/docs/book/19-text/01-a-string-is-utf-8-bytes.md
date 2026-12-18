---
title: "19.1. A string is UTF-8 bytes"
description: "A string holds UTF-8 bytes: len and indexing count bytes, while a rune is one Unicode code point of one to four bytes."
---
A `string` holds bytes and never changes. It is UTF-8 by convention: every literal is, and every function that builds a string writes it.

- `len(s)` counts bytes, and `s[i]` is the byte at `i`, of type `byte`, because both take constant time.
- Text is something else. A rune, of type `rune`, an `i32`, is one Unicode code point, and a code point takes one to four bytes.

`"héllo, 世界"` is 14 bytes and 9 runes:

```snello title="bytes.snello"
# package main
#
# import "fmt"
#
# func main() {
s := "héllo, 世界"
fmt.Println(len(s), len(s.Runes()), s[1], s.Runes()[1])
// 14 9 195 233
# }
```

```text
14 9 195 233
```

`s[1]` is the first byte of `é`, 195; its rune is 233, U+00E9. A rune prints as its number. To print it as text, convert it to a string, or print it with `fmt`'s `%c` verb.
