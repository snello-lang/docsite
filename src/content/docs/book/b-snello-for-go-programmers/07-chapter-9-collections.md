---
title: "B.7. Chapter 9: Collections"
description: "How Snello's slices, strings and maps differ from Go's: owned slices, methods in place of functions, options in place of -1, and full Unicode case."
---
This page maps [Collections](/book/09-collections/) onto Go: slices, strings and their text functions, and maps.

## Slices

| In Go | In Snello |
|---|---|
| `xs = append(xs, v)`, and remember to assign the result | `xs.Push(v)` changes `xs` itself, with no result to assign, since the slice owns its elements. A full slice doubles its room |
| A slice is a view; two slices may share an array and see each other's writes | A slice owns its elements. `xs[lo:hi]` is a borrow, and the borrow rules keep the two apart |
| `var xs []int` is `nil` and `len(xs) == 0` | A slice declared without a value is empty. There is no `nil` |
| `xs[i]` on a bad index panics | The same, in Go's words without `runtime error:`: `panic: index out of range [5] with length 3` |
| `slices.Clone(xs)`, `sort.Ints(xs)`, `slices.Contains(xs, v)` | `xs.Clone()`, `xs.Sort()`, `xs.Contains(v)`: methods on the slice |
| `slices.Index(xs, v)` returns -1 when absent | `xs.Index(v)` returns an `int?`: `None` when absent |
| `xs = append(xs, ys...)`, `xs = xs[:n]` | `xs.Extend(ys)`, and `xs.Truncate(n)`, which drops the elements it cuts off |
| `xs[0]`, `xs[len(xs)-1]` on a slice that may be empty | `xs.First()`, `xs.Last()`: a `ref T?` |
| `bytes.Equal(a, b)`, `bytes.Index(a, sep)` | `a.Equal(b)`, and `a.Find(sep)`, an `int?`. `a.Index(c)` finds one byte, as on every slice |
| `[]byte(s)` copies | The same: `[]byte(s)` and `string(b)` copy, and leave their operand as it was. When no code reads the operand afterwards, the bytes are given over instead, with no copy and no allocation |
| Integer overflow wraps; `math/bits` gives the carry of unsigned arithmetic, and nothing checks signed | It wraps. `a.CheckedAdd(b)`, `CheckedSub` and `CheckedMul` give `None` instead, and `Abs` and `Clamp` are methods |

## Strings

| In Go | In Snello |
|---|---|
| `strings.Fields(s)` returns substrings sharing the bytes of `s`, which the GC keeps alive | `s.Fields()` gives borrows into `s`, and a loop over them lends `s` |
| `strings.TrimSpace(s)` | `s.TrimSpace()` or `s.Trim()`, a borrow of the middle of `s`. Go's `strings.Trim(s, cutset)` is `s.TrimAny(cutset)`, and `strings.TrimFunc(s, f)` cuts the runes `f` accepts |
| `strings.TrimPrefix(s, p)`, `strings.TrimSuffix(s, p)` | `s.TrimPrefix(p)`, `s.TrimSuffix(p)`: a borrow of `s` |
| `strings.Index(s, t)`, `strings.LastIndex(s, t)` return -1 when absent | `s.Index(t)`, `s.LastIndex(t)` return an `int?` |
| `strings.Replace(s, old, new, -1)` replaces every one | `s.ReplaceAll(old, new)`. `s.Replace(old, new, n)` with an `n` of zero or less replaces none |
| `strings.Count(s, t)`, `strings.SplitN(s, sep, n)` | `s.Count(t)`, and `s.SplitN(sep, n)`, whose pieces are borrows of `s`; an `n` of zero or less gives none |
| `strings.Lines(s)` keeps each newline | `s.Lines()` drops it, and a carriage return before it |
| `for i, r := range s` yields runes | The same. An invalid byte reads as U+FFFD and moves on one byte, as in Go. The string is lent for the loop ([A range over a string yields runes](/book/19-text/03-a-range-over-a-string-yields-runes/)) |
| `p = utf8.AppendRune(p, r)`, assigning the result | `utf8.AppendRune(mut p, r)` appends, growing the slice, with nothing to assign. `utf8.EncodeRune(mut p, r)` writes at the start of `p` and returns how many bytes it wrote, zero when `p` is too short ([The encodings](/book/19-text/08-the-encodings-unicodeutf8-and-unicodeutf16/)) |
| `string(65)` is `"A"`, and `go vet` warns | `string(r)` takes a `rune` only. `string(65)` is refused: `cannot convert int to string` ([From runes back to a string](/book/19-text/02-from-runes-back-to-a-string/)) |
| `string(rs)` and `[]rune(s)` | `string(rs)` the same; `s.Runes()` for the runes |

## Case and Unicode

| In Go | In Snello |
|---|---|
| `strings.ToUpper` maps each rune by the simple mapping: `"ß"` stays `"ß"` | Full case mapping: `"ß"` upper-cases to `"SS"`, and a final capital sigma lowers to `ς` ([Case on strings](/book/19-text/05-case-on-strings/)) |
| `strings.EqualFold` compares by simple folding: `"ß"` and `"ss"` differ | `strings.EqualIgnoreCase` compares by full folding: they are equal ([Case on strings](/book/19-text/05-case-on-strings/)) |
| `strings.ToTitle` maps every letter to title case: `"ǆemal"` to `"ǅEMAL"` | `strings.ToTitle` title-cases by words, Unicode's way: `"ǆemal"` to `"ǅemal"`, and `"HELLO wORLD"` to `"Hello World"` ([Case on strings](/book/19-text/05-case-on-strings/)) |
| `unicode.SimpleFold(r)` walks a rune's case orbit | The same, and `unicode.CaseFold(r)` gives the one rune its case set folds to ([The unicode package](/book/19-text/04-the-unicode-package/)) |
| `unicode.IsUpper` is category Lu | `unicode.IsUpper` is the derived `Uppercase` property, `Ⓐ` included. `unicode.Category(r) == "Lu"` is Go's |
| `unicode.Is(unicode.Latin, r)` over a table | `unicode.InScript(r, "Latin")`, and `unicode.Script(r)` names the script |
| `golang.org/x/text/unicode/norm`, outside the standard library | `unicode/norm`, in it ([Normalization](/book/19-text/10-normalization-unicodenorm/)) |
| Grapheme clusters, words and sentences need a module | `unicode/segment`, in the standard library ([Segmentation](/book/19-text/11-segmentation-unicodesegment/)) |

## Maps

| In Go | In Snello |
|---|---|
| `v, ok := m[k]` | `m.Get(k)` is a `ref V?`. `m[k]` alone reads the zero value for a missing key, as in Go, and is refused when the values have none |
| `if _, ok := m[k]; !ok { m[k] = v }`, then `m[k]` | `m.GetOrInsert(k, v)`: one lookup, giving a `mut V` |
| `delete(m, k)` | `m.Remove(k)` returns the value as a `V?` |
| Map iteration order is random | Insertion order |
