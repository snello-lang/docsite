---
title: "19.11. Segmentation: unicode/segment"
description: "unicode/segment cuts text into the characters a reader sees, words and sentences, by the boundaries of Unicode's annex 29."
---
What a reader sees as one character can be several runes: a letter and its accent, a flag made of two regional indicators, an emoji with a skin tone, a consonant cluster of an Indian script. `"e\u0301🇫🇷👍🏽"`, an `e` with its accent, a flag and a thumb with a skin tone, is 19 bytes, 6 runes and 3 characters.

`unicode/segment` cuts text where the standard's annex 29 puts the boundaries:

| Function | Gives |
|---|---|
| `segment.Graphemes(s)` | the grapheme clusters, the characters a reader sees, for counting them, moving a cursor, or truncating text without splitting one |
| `segment.Words(s)` | the pieces between word boundaries: the words and, each a piece of its own, the punctuation and the runs of spaces between them; `3.14` and `can't` are one word |
| `segment.Sentences(s)` | the sentences, each with the spaces after it |

`segment.IsWord(piece)` tells a word, a piece with a letter or a number, from the rest.

Each function gives the pieces in order, each a borrow into the string, so nothing is copied and the pieces join back to the string. A loop over them lends the string for its duration, as `strings.Fields` does.

`segment.Count(kind, s)` counts the segments of `segment.Grapheme`, `segment.Word` or `segment.Sentence` without the slice:

```snello title="segments.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode/segment"
# 	"unicode/utf8"
# )
#
# func main() {
flags := "e\u0301🇫🇷👍🏽"
fmt.Println(len(flags), utf8.RuneCountInString(flags), segment.Count(segment.Grapheme, ref flags))
// 19 6 3
for _, w := range segment.Words("Hello, wörld! 3.14") {
	if segment.IsWord(w) {
		fmt.Printf("[%s]", w)
	}
}
// [Hello][wörld][3.14]
# }
```

```text
19 6 3
[Hello][wörld][3.14]
```

## Walking by offsets

`segment.Next(kind, s, at)` gives the boundary after `at`, for walking a string by offsets. It gives `Some(end)` while a segment starts at `at`, and `None` at the end of the string, as for an offset past it or below 0. So a walk stops on the one answer:

```snello title="walk.snello"
# package main
#
# import (
# 	"fmt"
# 	"unicode/segment"
# )
#
# func main() {
text := "Hi. Bye."
at := 0
for {
	match segment.Next(segment.Sentence, ref text, at) {
		None => break,
		Some(end) => {
			fmt.Printf("[%s]", text[at:end])
			at = end
		},
	}
}
// [Hi. ][Bye.]
# }
```

```text
[Hi. ][Bye.]
```

## The default boundaries

The boundaries are the standard's defaults, the same for every language:

- A sentence ends after `Mr.` as after any full stop followed by a capital, since telling an abbreviation from the end of a sentence takes a language's dictionary.
- Each Han ideograph is a word of its own.
- Words of Thai or Japanese, which put no space between them, take a dictionary too.
