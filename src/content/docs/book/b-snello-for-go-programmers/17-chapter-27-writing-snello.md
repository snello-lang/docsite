---
title: "B.17. Chapter 27: Writing Snello"
description: "How writing Snello well compares with Go's style: the same layout and names, snello fmt in place of gofmt, and signatures that say who owns what."
---
This page maps [Writing Snello](/book/27-writing-snello/) onto Go's style.

| In Go | In Snello |
|---|---|
| gofmt's layout and Effective Go's names | The same layout and the same naming, plus a file order: constants, types, exported API, then helpers ([A file, top to bottom](/book/27-writing-snello/01-a-file-top-to-bottom/)) |
| `gofmt -l`, `gofmt -d` and `go fmt ./...` | `snello fmt -l DIR`, `snello fmt -d FILE` and `snello fmt ./...`. It groups the imports as standard, the program's own and required, which gofmt leaves to goimports. It parses what it printed, and leaves a file as it is if the result would be another program ([Formatting](/book/32-the-snello-command/05-formatting/)) |
| `switch c { case beginObject: }`, a constant in a case | `match { c == beginObject => ... }`: a constant is no pattern, and `match c { beginObject => ... }` is refused, `beginObject is a constant, not a pattern` |
| `panic` in a library on a bad argument | An option, or a `Result` with an error that says where ([Errors are values](/book/27-writing-snello/05-errors-are-values/)). The standard library does not panic on its caller's input. `expect` and `testing` fail a test by panicking |
| A pointer parameter says nothing of who keeps the value | `ref T` is read, `mut T` changed, and `T` kept: the signature says it ([Borrows and ownership in a signature](/book/27-writing-snello/06-borrows-and-ownership-in-a-signature/)) |
