---
title: "19.5. Case on strings"
description: "Strings change case by Unicode's full case mapping, title-case by word, and compare ignoring case by full case folding."
---
A string changes case by Unicode's full case mapping, which a single rune cannot do: a rune may become several, so a string may grow.

- `strings.ToUpper("straße")` is `STRASSE`, and `ﬁ` upper-cases to `FI`.
- `strings.ToLower` lowers a capital sigma at the end of a word to the final form `ς`, as Greek writes it, and inside a word to `σ`: `ΟΔΥΣΣΕΥΣ` lowers to `οδυσσευς`.
- The string methods `s.ToUpper()` and `s.ToLower()` are the same functions.

## Title case

`strings.ToTitle` title-cases text as Unicode defines it. In each word, by the word boundaries of [Segmentation](/book/19-text/11-segmentation-unicodesegment/), the rune that starts it goes to its title case and the rest to lower case. So `straße ﬁx ǆungla` is `Straße Fix ǅungla`.

A word starts at its first letter, number or symbol, where ICU starts it by default:

- a quote before it is passed over, so `'tis` is `'Tis`;
- a digit that starts it stays as it is, so `3RD` is `3rd`.

The mappings are the ones that hold in every language. A language's own rules, such as Turkish `i` upper-casing to `İ`, are a locale's.

```snello title="case.snello"
# package main
#
# import (
# 	"fmt"
# 	"strings"
# )
#
# func main() {
fmt.Println(strings.ToUpper("straße"), strings.ToLower("ΟΔΥΣΣΕΥΣ"), strings.ToTitle("straße ﬁx ǆungla"))
// STRASSE οδυσσευς Straße Fix ǅungla
fmt.Println(strings.EqualIgnoreCase("Straße", "STRASSE"), strings.EqualIgnoreCase("ı", "I"))
// true false
# }
```

```text
STRASSE οδυσσευς Straße Fix ǅungla
true false
```

## Comparing ignoring case

`strings.EqualIgnoreCase(s, t)` says whether two strings are equal ignoring case, by Unicode's full case folding, its default caseless match. It is to `==` what ignoring case is to comparing.

- `Straße` and `STRASSE` are equal, and so are `ΣΑΣ` and `σας`.
- Dotless `ı` and `I` are not, since outside Turkish `I` folds to `i`.
- A stray byte reads as U+FFFD, so two strings that differ only in stray bytes are equal.
