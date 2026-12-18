---
title: "37. Documenting a package"
description: "The design is Documentation."
---
The design is [Documentation](https://github.com/snello-lang/snello/blob/main/_docs/design/13-documentation.md). The command is [`cmd/snello/doc.go`](https://github.com/snello-lang/snello/blob/main/cmd/snello/doc.go); what it reads and prints is [`compiler/doc/`](https://github.com/snello-lang/snello/tree/main/compiler/doc), over the comments the parser keeps when asked, [`compiler/parser/comments.go`](https://github.com/snello-lang/snello/blob/main/compiler/parser/comments.go).

A package documents itself with comments on its declarations, and `snello doc` prints them: a package's overview, a name's page, or a member of a type, for the standard library, the predeclared names and the program's own packages alike. What it prints comes from the package as the checker sees it, so a page is always a package that compiles, and it shows what a signature says that a comment need not repeat: how each argument is passed, `ref`, `mut` or by value, and the traits a type implements.
