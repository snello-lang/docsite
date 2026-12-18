---
title: "B.20. Chapter 37: Documenting a package"
description: "Chapter 37: Documenting a package, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| A doc comment above a declaration, with headings, lists, code and `[Name]` links (go.dev/doc/comment) | The same comments, by the same rules, but for link definitions, `[Text]: URL`: a web address is written in the text, and a link to a name that names nothing is warned of, where text in brackets that is no name, `[RFC 7159]`, stays text |
| A `const ( ... )` block shares the comment above it | Consecutive `const` lines, with no blank line between, share the comment above the first, as a block does |
| A link that names nothing is left as text, silently | A link that names nothing is warned of, with its file and line |
| `go doc strings.Builder` | `snello doc strings.Builder`, whose signatures show how each argument is passed, `ref`, `mut` or by value |
| `go doc Reader` looks in the current directory's package alone, and `go doc rand.Int` takes the first package named `rand` it finds, `crypto/rand` | `snello doc Reader` names every package that has it, `bufio, io and strings`, and a package settles it |
| A type's page cannot say which interfaces it satisfies | A type's declaration names the traits it implements, and a trait's page lists the types that implement it |
