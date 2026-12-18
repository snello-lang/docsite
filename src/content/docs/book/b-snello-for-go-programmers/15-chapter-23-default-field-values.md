---
title: "B.15. Chapter 23: Default field values"
description: "How Snello's default field values replace Go's zero-means-default fields and functional options."
---
This page maps [Default field values](/book/23-default-field-values/) onto Go.

| In Go | In Snello |
|---|---|
| A settings struct whose zero fields mean "the default", read with `if o.Port == 0 { port = 8080 }` | `port int = 8080` in the struct. A literal that leaves the field out takes it, and `0` stays a value of its own |
| Functional options, `NewServer(WithPort(9000), WithVerbose())` | A struct literal, `Server{port: 9000}`: every setting named, and any of them skipped |
| `os.OpenFile(path, os.O_WRONLY\|os.O_APPEND\|os.O_CREATE, 0o644)` | The same, or `os.OpenOptions{Read: false, Append: true, Create: true, Perm: 0o644}.Open(path)` |
| Every struct has a zero value, `var o Options` | A struct with a default has none: `var o Options` is refused, `cannot declare o without a value`, and `o := Options{}` takes every default ([No zero value](/book/23-default-field-values/04-no-zero-value/)) |
