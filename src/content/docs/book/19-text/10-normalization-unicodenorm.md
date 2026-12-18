---
title: "19.10. Normalization: unicode/norm"
description: "unicode/norm puts a string in one of Unicode's four normal forms, so that text written with different runes compares equal."
---
The same text can be written with different runes: `é` is one rune, U+00E9, or `e` followed by a combining acute accent, U+0301. The two look the same and compare unequal, byte for byte. Normalization puts a string in one form, so that they compare equal.

`unicode/norm` has the four forms of the standard:

| Form | What it does |
|---|---|
| `norm.NFC` | decomposes, then composes again; most text is written in it, and it is the form to compare and store by |
| `norm.NFD` | decomposes every rune, each mark after its letter in canonical order |
| `norm.NFKC`, `norm.NFKD` | the same, and also replace a compatibility character by its plain form, `ﬁ` by `fi` and `²` by `2`, for search and identifiers |

```snello title="norm.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode/norm"
# )
#
# func main() {
one := "caf\u00E9"
two := "cafe\u0301"
fmt.Println(one == two, norm.String(norm.NFC, ref one) == norm.String(norm.NFC, ref two), len(one), len(two))
// false true 5 6
fmt.Println(norm.String(norm.NFKC, "ﬁ x²"))
// fi x2
# }
```

```text
false true 5 6
fi x2
```

- `norm.String(f, s)` gives a new string in the form.
- `norm.IsNormalString(f, s)` says whether `s` is in the form already. It uses the standard's quick check, which reads the string once and allocates nothing, and normalizes only when the check cannot tell.

Korean syllables decompose and compose by the standard's algorithm. A stray byte becomes U+FFFD, so a string with one is in no form.
