---
title: "19.9. Writing and reading runes"
description: "strings.Builder.WriteRune appends a rune, and bufio.Reader.ReadRune and UnreadRune read runes one at a time."
---
`strings.Builder.WriteRune(r)` appends a rune's bytes, or those of U+FFFD for a value that is not a code point.

`bufio.Reader.ReadRune()` returns `Result<(rune, int)?, io.Error>`: the next rune and its width in bytes, or `None` at the end. A stray byte reads as U+FFFD of width one.

`ReadRune` asks the reader under it for more only while its bytes are the start of a rune cut short. So a rune typed at a terminal, or bytes already no rune's start, come back without waiting.

`UnreadRune()` puts back the rune just read, for a scanner that looks one rune ahead. It returns false, changing nothing, after any other call.
