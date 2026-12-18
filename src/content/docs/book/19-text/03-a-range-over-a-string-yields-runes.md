---
title: "19.3. A range over a string yields runes"
description: "A range over a string gives each rune and its byte offset, reads a stray byte as U+FFFD, and a counted loop walks the bytes."
---
`for i, r := range s` gives each rune and the byte offset it starts at, so the offsets step by the rune's width:

```snello title="range.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode/utf8"
# )
#
# func main() {
# 	s := "héllo, 世界"
for i, r := range s {
	fmt.Println(i, r, utf8.RuneLen(r))
}
// 0 104 1, 1 233 2, 3 108 1, ... 8 19990 3, 11 30028 3
# }
```

```text
0 104 1
1 233 2
3 108 1
4 108 1
5 111 1
6 44 1
7 32 1
8 19990 3
11 30028 3
```

`for i := range s` gives the offsets alone, and `for range s` counts.

The string is lent for the loop, as `range s.Fields()` lends it. The loop body may read `s` but not assign it or move it, and `s` is there after the loop. The runes are copies, so nothing is consumed.

## A string that is not valid UTF-8

A string need not be valid UTF-8: one read from a file or a socket may hold any bytes. A byte that does not start a valid sequence yields U+FFFD, `utf8.RuneError`, and the loop moves on one byte. So a broken string is read through to its end, and every stray byte is seen:

```snello title="stray.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode/utf8"
# )
#
# func main() {
for i, r := range "a\xffb" {
	fmt.Println(i, r, r == utf8.RuneError)
}
// 0 97 false, 1 65533 true, 2 98 false
# }
```

```text
0 97 false
1 65533 true
2 98 false
```

The same rule holds everywhere the language reads a string as text: `s.Runes()`, the case functions, `Fields` and `Trim`, `%q`, every function of `unicode/utf8`, `bufio.Reader.ReadRune`, normalization and segmentation. So a string reads the same whichever of them a program uses.

`utf8.ValidString(s)` says whether there is any stray byte to read, and `strings.ToValidUTF8(s, "?")` replaces each run of them.

## Walking the bytes

To walk the bytes, write the counted loop. It allocates nothing:

```snello title="bytewalk.snello"
# package main
#
# import "fmt"
#
# func main() {
# 	s := "héllo, 世界"
ascii := 0
for i := 0; i < len(s); i++ {
	if s[i] < 0x80 {
		ascii += 1
	}
}
# 	fmt.Println(ascii)
# }
```

The range walks the runes without a slice, and `utf8.RuneCountInString(s)` counts them without one.
