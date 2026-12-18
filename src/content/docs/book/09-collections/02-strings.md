---
title: "9.2. Strings"
description: "A string is immutable UTF-8 bytes: indexing, slicing, converting to and from []byte, its text methods, and the pieces that borrow it."
---
A string is immutable bytes.

- `len(s)` is its length in bytes, and `s[i]` the byte at `i`, of type `byte`.
- `s[lo:hi]` lends the bytes between, as a `ref string`.
- `+` builds a new string from two, and `==` and `<` compare bytes.
- `for i, r := range s` yields each rune and the byte offset it starts at, and the string is lent for the loop. [Text: strings, runes and Unicode](/book/19-text/) has runes, the `unicode` packages, and what a string that is not valid UTF-8 reads as.

`[]byte(s)` copies the bytes into a slice that can be changed, and `string(b)` copies a byte slice into a string. Both leave their operand as it was. When no code reads the operand after the conversion, the compiler gives its bytes to the new value instead of copying them; the program cannot see the difference. So a function that builds a string in a buffer and returns `string(out)` makes one allocation, not two.

## Methods

Operations on text are methods. Most return views into the string, which cost nothing and live as borrows do:

| Method | Returns |
|---|---|
| `s.Len()` | The length in bytes, like `len(s)` |
| `s.Bytes()` | The bytes as a `ref []byte`, a view with nothing copied: what an `io.Writer` is handed, where `[]byte(s)` copies |
| `s.Trim()` | `s` without white space at either end, as a borrow: Go's `strings.TrimSpace` |
| `s.Fields()` | The pieces between white space, each a borrow; use it in a `for` |
| `s.Lines()` | The lines, without their newline or a carriage return before it, each a borrow; a last line without a newline counts, a trailing newline makes no empty one. Go's `strings.Lines` keeps each newline |
| `s.Split(sep)` | The pieces between each `sep`, likewise; an empty `sep` gives each UTF-8 sequence, and none of an empty string |
| `s.SplitOnce(sep)` | The parts before and after the first `sep`, as `(ref string, ref string)?` |
| `s.SplitN(sep, n)` | At most `n` pieces, the last holding the rest; zero or less gives none, since `Split` is the name for all |
| `s.SplitAfter(sep)`, `s.SplitAfterN(sep, n)` | The same cuts made after each `sep`, so each piece but the last keeps it and the pieces join back to `s` |
| `s.TrimSpace()` | The same as `Trim`, under Go's name |
| `s.TrimPrefix(p)`, `s.TrimSuffix(p)` | `s` without `p` at its start or end, as a borrow; `s` itself when `p` is not there |
| `s.CutPrefix(p)`, `s.CutSuffix(p)` | The rest after `p` at the start, or before `p` at the end, as `ref string?`: `None` when `p` is not there, so `if rest := line.CutPrefix("--") { ... }` says whether it cut |
| `s.TrimLeft(cutset)`, `s.TrimRight(cutset)`, `s.TrimAny(cutset)` | `s` without the runes of `cutset` at its start, its end, or both, as a borrow: `line.TrimAny(" -")` strips spaces and dashes from both ends |
| `s.Index(t)`, `s.LastIndex(t)` | The offset of the first or last `t`, as `int?`: `None` when it is not there |
| `s.IndexAny(chars)`, `s.LastIndexAny(chars)`, `s.ContainsAny(chars)` | The offset of the first or last rune that is one of the runes of `chars`, as `int?`, and whether there is one: `line.IndexAny(":=")` finds the first of either |
| `s.IndexByte(c)`, `s.LastIndexByte(c)` | The offset of the first or last byte `c`, as `int?` |
| `s.Count(t)` | How many times `t` occurs without overlapping; an empty `t` counts the runes plus one |
| `s.Replace(old, new, n)`, `s.ReplaceAll(old, new)` | A new, owned string with the first `n`, or every, `old` replaced; `n` of zero or less replaces none |
| `s.HasPrefix(t)`, `s.HasSuffix(t)`, `s.Contains(t)` | Whether `t` begins, ends or appears in `s` |
| `s.ToUpper()`, `s.ToLower()` | A new, owned string, every letter changed by Unicode's full case mapping, so `"ß".ToUpper()` is `"SS"` ([Case on strings](/book/19-text/05-case-on-strings/)) |
| `s.Clone()` | A new, owned copy of `s` |

Text is UTF-8:

- `ToUpper` and `ToLower` change every letter by Unicode's full case mapping: `"àéî".ToUpper()` is `ÀÉÎ`, and `"ß".ToUpper()` is `SS`.
- White space, for `Trim` and `Fields`, is what Unicode calls white space, a no-break space or an ideographic space among it.
- A byte that is not valid UTF-8 reads as the replacement character U+FFFD, which `ToUpper` writes in its place.

A slice expression out of range stops the program in Go's words: `slice bounds out of range [3:1]` or `[:10] with length 3`. So does `make` with a negative length, or a capacity below it: `makeslice: len out of range`.

## Pieces borrow the string

The pieces `Fields`, `Lines`, `Split` and `SplitN` yield borrow the string they came from. So `for _, w := range text.Fields()` lends `text` for the loop. They come as a slice of borrows, `[]ref string`, a type a program writes too ([Slices of borrows](/book/06-borrows/11-slices-of-borrows/)).

To keep a piece, clone it or build an owned string from it. That is what `wordfreq`, in [A program](/book/03-basics/01-a-program/), does with `w.ToLower()` before using the word as a map key.

A variable holding the pieces holds the string as long as it is used, as a variable holding a `ref string` does:

- `parts := s.Split(",")`, then `s = t` while `parts` is still read, is refused: `s cannot change while parts borrows it`.
- Pieces of another string pushed or extended into `parts` make it hold that string too.

`SplitOnce` is made for `if` with a binding:

```snello title="settings.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
# 	line := "name = Ada".Clone()
# 	settings := map[string]string{}
if (k, v) := line.SplitOnce("=") {
	settings.Insert(k.Trim().Clone(), v.Trim().Clone())
}
# 	fmt.Println(settings)
# }
```
