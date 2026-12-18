---
title: "19.6. Searching and splitting by rune"
description: "Find, trim and split a string by rune, with a predicate or a set of runes, and make several replacements in one pass with strings.Replacer."
---
`strings.IndexRune(s, r)` gives the byte offset of the first `r`, or -1, and `ContainsRune` says whether there is one.

## With a predicate

The functions that take a predicate on runes, `func(rune) bool`, work with any of `unicode`'s:

| Function | What it does |
|---|---|
| `IndexFunc`, `LastIndexFunc` | find the first and last rune for which it holds |
| `ContainsFunc(s, f)` | is `IndexFunc` as a question |
| `TrimFunc`, `TrimLeftFunc`, `TrimRightFunc` | lend the string without such runes at its ends |
| `FieldsFunc` | splits around runs of them, each piece a borrow into the string |
| `strings.Map(f, s)` | gives a new string of each rune passed through `f`, dropping a rune for which `f` returns a negative value |

## With a set of runes

A set of runes written as a string serves the same searches without a function:

| Method | What it does |
|---|---|
| `s.IndexAny(":=")`, `s.LastIndexAny(chars)` | give the offset of the first or last rune that is one of them, as `int?` |
| `s.ContainsAny(chars)` | says whether there is one |
| `s.TrimLeft(cutset)`, `s.TrimRight(cutset)`, `s.TrimAny(cutset)` | lend the string without such runes at its start, its end, or both |

`s.Trim()`, with no set, trims white space.

The set is read as UTF-8, so `"naïve".IndexAny("éï")` is `Some(2)`. A byte that is not UTF-8 is found by `utf8.RuneError` in the set, as a range over the string reads it.

## Several replacements in one pass

Several replacements made in one pass are a `strings.Replacer`, built once from pairs of old and new strings and kept. At each position, the first pair, in the order given, whose old string starts there replaces it. The pass moves past the match, so matches never overlap and a new string is never looked at again. `NewReplacer` copies its pairs, and returns `None` for an odd count.

```snello title="replacer.snello"
# package main
#
# import (
# 	"fmt"
# 	"strings"
# )
#
# func main() {
esc := strings.NewReplacer("&", "&amp;", "<", "&lt;", ">", "&gt;") ?? return
fmt.Println(esc.Replace("a < b & c"))
// a &lt; b &amp; c
# }
```

```text
a &lt; b &amp; c
```

An empty old string matches before every rune and at the end, as `ReplaceAll` places it. A pair given before it takes a position alone, and one given after it still matches there, after the empty string's new text.
