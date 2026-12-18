---
title: "19. Text: strings, runes and Unicode"
description: "How Snello handles text: strings as UTF-8 bytes, runes, the unicode package, case, the UTF-8 and UTF-16 encodings, normalization and segmentation."
---
A Snello string holds UTF-8 bytes, and a rune is one Unicode code point. This chapter shows how to move between the two, and how to work with Unicode text: the character properties of the `unicode` package, case on strings, searching by rune, text in a `[]byte`, the encodings `unicode/utf8` and `unicode/utf16`, normalization with `unicode/norm`, and segmentation into characters, words and sentences with `unicode/segment`.

Snello's text follows Unicode 18.0.0. Every table is tested on every code point, and every algorithm on every line of the test file Unicode publishes for it.

Laying text out, breaking lines and ordering bidirectional text are subjects of their own, and so are the rules of a locale, such as sorting by a language's order or the Turkish dotted i.
