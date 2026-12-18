---
title: "B.15. Chapter 23: Default field values"
description: "Chapter 23: Default field values, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| A settings struct whose zero fields mean "the default", read with `if o.Port == 0 { port = 8080 }` | `port int = 8080` in the struct; a literal that leaves the field out takes it, and `0` stays a value of its own |
| Functional options, `NewServer(WithPort(9000), WithVerbose())` | a struct literal, `Server{port: 9000}`, every setting named, any of them skipped |
| `os.OpenFile(path, os.O_WRONLY\|os.O_APPEND\|os.O_CREATE, 0o644)` | the same, or `os.OpenOptions{Read: false, Append: true, Create: true, Perm: 0o644}.Open(path)` |
| Every struct has a zero value, `var o Options` | a struct with a default has none: `var o Options` is refused, `o := Options{}` takes every default |
