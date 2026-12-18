---
title: "19.2. From runes back to a string"
description: "s.Runes() gives a string's runes as an owned []rune, and string(rs) and string(r) build a string back from runes."
---
`s.Runes()` gives an owned `[]rune` of exactly the string's runes, for a program that must index them, change them or keep them.

`string(rs)` builds the UTF-8 string of a `[]rune`, and `string(r)` that of one rune. A value that is not a code point becomes U+FFFD:

```snello title="runes.snello"
# package main
#
# import "fmt"
#
# func main() {
# 	s := "héllo, 世界"
rs := s.Runes()
rs.Push('!')
fmt.Println(string(rs), string(rs[1]), string('x')) // back from runes to a string
// héllo, 世界! é x
# }
```

```text
héllo, 世界! é x
```

Only a `rune` converts to a string, never an `int`. `string(65)` is refused: in a language where it means `"A"`, it is a common mistake for `"65"`, which is `strconv.Itoa(65)`.
