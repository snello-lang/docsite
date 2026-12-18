---
title: "B.17. Chapter 27: Writing Snello"
description: "Chapter 27: Writing Snello, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| gofmt's layout and Effective Go's names | the same layout and the same naming, plus the file order of chapter 27: constants, types, exported API, then helpers |
| `gofmt -l`, `gofmt -d` and `go fmt ./...` | `snello fmt -l DIR`, `snello fmt -d FILE` and `snello fmt DIR`; it groups the imports as standard, the program's own and required, which gofmt leaves to goimports, and it parses what it printed and leaves a file as it is if it would be another program (chapter 32) |
| `switch c { case beginObject: }`, a constant in a case | `match { c == beginObject => ... }`: a constant is no pattern |
| `panic` in a library on a bad argument | an option or a `Result` with an error that says where; the standard library does not panic on its caller's input, and `expect` and `testing` fail a test by panicking |
| a pointer parameter says nothing of who keeps the value | `ref T` read, `mut T` changed, `T` kept: the signature says it |
