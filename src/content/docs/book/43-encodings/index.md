---
title: "43. Bytes as text and as layouts: encoding/hex, encoding/base64 and encoding/binary"
description: "Writing bytes as text with encoding/hex and encoding/base64, and numbers and structs as byte layouts with encoding/binary, and reading them back."
---
Bytes leave a program in two ways:

- **As text,** where only printable characters travel: a hash in a log line, a key in a configuration file, a token in a URL.
- **As a layout,** where a file format or a network protocol says which byte means what: a header of a magic number, a version and a length, in a stated byte order.

Three packages cover them:

| Package | What it does |
|---|---|
| `encoding/hex` | writes bytes as hexadecimal text and reads them back |
| `encoding/base64` | writes bytes as base64 text and reads them back |
| `encoding/binary` | writes numbers, and arrays and structs of them, as a layout, and reads them back |

None of the three stops the program. A buffer too short is `None`, `false` or an error. Text that does not decode, and input that ends too soon, are errors that say why and where.

This chapter shows each package in turn, then how fast they are.

The reasoning behind the three packages is in the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md).
