---
title: "B.7. Chapter 9: Collections"
description: "Chapter 9: Collections, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| `xs = append(xs, v)`, and remember to assign the result | `xs.Push(v)` changes `xs` itself, with no result to assign, since the slice owns its elements; a full slice doubles its room |
| A slice is a view; two slices may share an array and see each other's writes | A slice owns its elements; `xs[lo:hi]` is a borrow, and the borrow rules keep the two apart |
| `var xs []int` is `nil` and `len(xs) == 0` | A slice declared without a value is empty; there is no `nil` |
| `xs[i]` on a bad index panics | The same, in Go's words without `runtime error:`: `panic: index out of range [5] with length 3` |
| `slices.Clone(xs)`, `sort.Ints(xs)`, `slices.Contains(xs, v)` | `xs.Clone()`, `xs.Sort()`, `xs.Contains(v)`: methods on the slice |
| `slices.Index(xs, v)` returns -1 when absent | `xs.Index(v)` returns `int?`: `None` when absent |
| `xs = append(xs, ys...)`, `xs = xs[:n]` | `xs.Extend(ys)`, `xs.Truncate(n)`, which drops the elements it cuts off |
| `xs[0]`, `xs[len(xs)-1]` on a slice that may be empty | `xs.First()`, `xs.Last()`, `ref T?` |
| `bytes.Equal(a, b)`, `bytes.Index(a, sep)` | `a.Equal(b)`, `a.Find(sep)`, `int?`; `a.Index(c)` finds one byte, as on every slice |
| `strings.Fields(s)` returns substrings sharing the bytes of `s`, which the GC keeps alive | `s.Fields()` yields borrows into `s`, and a loop over them lends `s` |
| `strings.TrimSpace(s)` | `s.TrimSpace()` or `s.Trim()`, a borrow of the middle of `s`; Go's `strings.Trim`, with a set of runes to cut, is `strings.TrimFunc(s, f)`, cutting the runes `f` accepts |
| `strings.TrimPrefix(s, p)`, `strings.TrimSuffix(s, p)` | `s.TrimPrefix(p)`, `s.TrimSuffix(p)`, a borrow of `s` |
| `strings.Index(s, t)`, `strings.LastIndex(s, t)` return -1 when absent | `s.Index(t)`, `s.LastIndex(t)` return `int?` |
| `strings.Replace(s, old, new, -1)` replaces every one | `s.ReplaceAll(old, new)`; `s.Replace(old, new, n)` with `n` of zero or less replaces none |
| `strings.Count(s, t)`, `strings.SplitN(s, sep, n)` | `s.Count(t)`, `s.SplitN(sep, n)`, its pieces borrows of `s`; `n` of zero or less gives none |
| `if _, ok := m[k]; !ok { m[k] = v }` then `m[k]` | `m.GetOrInsert(k, v)`: one lookup, a `mut V` |
| Integer overflow wraps; `math/bits` gives the carry of unsigned arithmetic, and nothing checks signed | It wraps; `a.CheckedAdd(b)`, `CheckedSub` and `CheckedMul` give `None` instead, and `Abs` and `Clamp` are methods |
| `strings.Lines(s)` keeps each newline | `s.Lines()` drops it, and a carriage return before it |
| `for i, r := range s` yields runes | The same, an invalid byte reading as U+FFFD and moving on one byte, as in Go; the string is lent for the loop (chapter 19) |
| `p = utf8.AppendRune(p, r)`, assigning the result | `utf8.AppendRune(mut p, r)` appends, growing the slice, with nothing to assign; there is no `EncodeRune` (chapter 19) |
| `strings.ToUpper` maps each rune by the simple mapping: `"ß"` stays `"ß"` | Full case mapping: `"ß"` upper-cases to `"SS"`, and a final capital sigma lowers to `ς` (chapter 19) |
| `strings.EqualFold` compares by simple folding: `"ß"` and `"ss"` differ | `strings.EqualIgnoreCase` compares by full folding: they are equal (chapter 19) |
| `unicode.SimpleFold(r)` walks a rune's case orbit | `unicode.CaseFold(r)` gives the one rune its case set folds to |
| `strings.ToTitle` maps every letter to title case, `"ǆemal"` to `"ǅEMAL"` | `strings.ToTitle` title-cases by words, Unicode's way: `"ǆemal"` to `"ǅemal"`, `"HELLO wORLD"` to `"Hello World"` (chapter 19) |
| `unicode.IsUpper` is category Lu | `unicode.IsUpper` is the derived `Uppercase` property, `Ⓐ` included; `unicode.Category(r) == "Lu"` is Go's |
| `string(65)` is `"A"`, and `go vet` warns | `string(r)` takes a `rune` only; `string(65)` is refused (chapter 19) |
| `string(rs)` and `[]rune(s)` | `string(rs)` the same; `s.Runes()` for the runes |
| `unicode.Is(unicode.Latin, r)` over a table | `unicode.InScript(r, "Latin")`, and `unicode.Script(r)` names it |
| `golang.org/x/text/unicode/norm`, outside the standard library | `unicode/norm`, in it (chapter 19) |
| Grapheme clusters, words and sentences need a module | `unicode/segment`, in the standard library (chapter 19) |
| `[]byte(s)` copies | The same: `[]byte(s)` and `string(b)` copy, and leave their operand as it was; when no code reads the operand afterwards, the bytes are given over instead, with no copy and no allocation |
| `v, ok := m[k]` | `m.Get(k)` is a `ref V?`; `m[k]` alone reads the zero value for a missing key, as in Go, and is refused when the values have none |
| `delete(m, k)` | `m.Remove(k)` returns the value as `V?` |
| Map iteration order is random | Insertion order |
