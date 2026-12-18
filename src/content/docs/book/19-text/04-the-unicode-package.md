---
title: "19.4. The unicode package"
description: "The unicode package answers questions about one rune from Unicode's tables: its category, properties, script, numeric value and case."
---
`unicode` answers questions about one rune from Unicode's own tables, at the version `unicode.Version` names, 18.0.0.

## The general category

Most of its questions are about a rune's general category, the two letters Unicode gives every code point:

| Function | True for |
|---|---|
| `IsLetter(r)` | a letter, category L: `a`, `É`, `Ж`, `世` |
| `IsTitle(r)` | a title case digraph, Lt, such as `ǅ` |
| `IsMark(r)` | a mark, M: a combining accent, a vowel sign |
| `IsNumber(r)` | a number, N: `7`, `²`, `Ⅻ` |
| `IsDigit(r)` | a decimal digit, Nd: `0` to `9`, and `٣`, ARABIC-INDIC DIGIT THREE; not `²` |
| `IsPunct(r)` | punctuation, P: `!`, `¿`, `。` |
| `IsSymbol(r)` | a symbol, S: `+`, `€`, an emoji |
| `IsControl(r)` | a control character, Cc: the C0 and C1 controls |
| `IsSpace(r)` | Unicode's `White_Space` property, the runes `Fields` splits at: the space, tab, newline, U+00A0, U+3000; not U+200B |
| `IsGraphic(r)` | a letter, mark, number, punctuation, symbol or space separator, Zs |
| `IsPrint(r)` | the same with the ASCII space as its only space: what `%q` leaves unescaped |

## Derived properties

Other functions ask for the properties Unicode derives beyond a category, the ones identifiers and case are defined by:

| Function | True for |
|---|---|
| `IsUpper(r)`, `IsLower(r)` | the derived `Uppercase` and `Lowercase`: the letters of Lu and Ll, and runes such as `Ⓐ` and `ª`; `Category(r) == "Lu"` asks for the letters alone |
| `IsAlphabetic(r)` | the derived `Alphabetic`: every letter and the marks and numbers that write words, such as a Devanagari vowel sign |
| `IsIDStart(r)`, `IsIDContinue(r)` | `XID_Start` and `XID_Continue`, annex 31's identifiers: a letter of any script starts one, and digits, marks and `_` go on |
| `IsEmoji(r)` | the `Emoji` property: `😀` and `❤`, and also the digits, `#` and `*`, which form keycaps |

## Category, script and value

| Function | Gives |
|---|---|
| `Category(r)` | the two letters themselves: `Lu` for `A`, and `Cn` for a code point Unicode has not assigned |
| `Script(r)` | the script by Unicode's name: `Latin`, `Cyrillic`, `Han`; `Common` for a rune many scripts use, such as a digit or `€`; `Inherited` for a mark that takes its letter's; `Unknown` for an unassigned code point |
| `ScriptCode(r)` | the script's four-letter code: `Latn`, `Hani`, `Zyyy` |
| `InScript(r, name)` | whether the rune is in the script, named either way |
| `DigitValue(r)` | a decimal digit's value, of any script, or `None` |
| `NumericValue(r)` | the value Unicode gives any number, or `None`: `12` for `Ⅻ`, `0.5` for `½`, and `5` for the ideograph `五`, whose value comes from Unihan |

```snello title="properties.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode"
# )
#
# func main() {
for _, r := range "A٣€Ж世" {
	fmt.Println(r, unicode.Category(r), unicode.Script(r), unicode.ScriptCode(r), unicode.IsSymbol(r), unicode.IsNumber(r))
}
// 65 Lu Latin Latn false false, 1635 Nd Arabic Arab false true, 8364 Sc Common Zyyy true false, ...
fmt.Println(unicode.DigitValue(0x0663), unicode.NumericValue(0x216B), unicode.IsAlphabetic(0x093E), unicode.IsIDStart('_'), unicode.IsEmoji(0x1F600))
// Some(3) Some(12) true false true
# }
```

```text
65 Lu Latin Latn false false
1635 Nd Arabic Arab false true
8364 Sc Common Zyyy true false
1046 Lu Cyrillic Cyrl false false
19990 Lo Han Hani false false
Some(3) Some(12) true false true
```

## Case of one rune

`ToUpper(r)`, `ToLower(r)` and `ToTitle(r)` give the rune's simple case mapping, one rune to one rune, and the rune itself when it has none.

`CaseFold(r)` gives its simple case folding: every rune of a set that differs only in case maps to the same one. `K`, `k` and the Kelvin sign `K` all fold to `k`. So two runes are equal ignoring case when they fold to the same rune.

A value that is not a code point, a negative one or one past `unicode.MaxRune`, has no property: its category is `Cn`, its script `Unknown`, it has no value, and it maps to itself.

## Whole sets of runes

A program that compiles a class of runes, as a regular expression compiles `\p{Greek}` or `(?i)k`, needs a category's or a script's runes all at once, not one answer at a time.

- `CategoryRanges(name)` and `ScriptRanges(name)` give them as ranges sorted by code point, or `None` for a name of nothing.
- `SimpleFold(r)` gives the next rune equal to `r` ignoring case, wrapping round, so a loop from any member visits them all.

```snello title="ranges.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode"
# )
#
# func classes() ()? {
greek := unicode.ScriptRanges("Greek")?           // [{880 883} {885 887} ...]
letters := unicode.CategoryRanges("Letter")?      // L: Lu, Ll, Lt, Lm and Lo
r := 'k'
for {
	fmt.Printf("%c ", r)                          // k K K: k, the Kelvin sign, K
	r = unicode.SimpleFold(r)
	if r == 'k' { break }
}
# 	return Some(())
# }
#
# func main() {
# 	classes()
# }
```

A category is named by its two letters, `Lu`, a group by its letter, `L`, or either by its long name, `Uppercase_Letter`. A script is named by its name, `Greek`, or its code, `Grek`. Names are matched as Unicode's loose matching says, so `uppercase letter` and `is-Uppercase-Letter` are `Lu` too.

## Upper-casing the first letter of each word

Upper-casing the first letter of every word walks the runes and writes each to a builder:

```snello title="title.snello"
# package main
#
# import (
# 	"fmt"
# 	"strings"
# 	"unicode"
# )
#
func title(s ref string) string {
	var b strings.Builder
	start := true
	for _, r := range s {
		if start && unicode.IsLetter(r) {
			b.WriteRune(unicode.ToUpper(r))
		} else {
			b.WriteRune(r)
		}

		start = unicode.IsSpace(r)
	}

	return b.String()
}
#
# func main() {
# 	fmt.Println(title("élan vital 2 mondo"))
# }
```

```text
Élan Vital 2 Mondo
```

`title("élan vital 2 mondo")` is `Élan Vital 2 Mondo`. `strings.ToTitle`, in [Case on strings](/book/19-text/05-case-on-strings/), does it by Unicode's own rules.
