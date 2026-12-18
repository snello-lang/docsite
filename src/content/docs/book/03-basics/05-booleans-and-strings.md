---
title: "3.5. Booleans and strings"
description: "The bool type and its operators, and the string type: UTF-8 bytes, indexing, slicing, joining and its methods."
---
`bool` has `true` and `false`, with `&&`, `||` and `!`.

## Strings

A `string` is a sequence of UTF-8 bytes that owns its memory and never changes.

- `len(s)` is its length in bytes, and `s[i]` is a byte.
- `for i, r := range s` walks its runes, the code points, each of type `rune`, as [A range over a string yields runes](/book/19-text/03-a-range-over-a-string-yields-runes/) describes.
- Character literals such as `'+'` and `'0'` take the type the context asks for, usually `byte`.

```snello
# package main
#
# struct Lexer {
# 	src string
# 	pos int
# }
#
# struct TempDir {
# 	path string
# }
#
# func main() {
# 	l := Lexer{src: "  word", pos: 0}
# 	tmp := TempDir{path: "/tmp/work"}
# 	start := 0
for l.pos < len(l.src) && l.src[l.pos] == ' ' { l.pos += 1 }
c := l.src[l.pos]
text := l.src[start:l.pos]
target := tmp.path + "/copy.txt"
# }
```

- `s[a:b]` lends a piece of the string, as a `ref string`, for as long as the original is around. It copies nothing. [Borrows](/book/06-borrows/) explains lending.
- `+` reads both sides and builds a new string.

The operations on strings are methods on the value: `s.Fields()`, `s.Split("\n")`, `s.SplitOnce("=")`, `s.Trim()`, `s.HasPrefix(p)`, `s.Contains(t)` and `s.ToLower()`. `s.Clone()` makes an owned copy. [Strings](/book/09-collections/02-strings/) lists them.
