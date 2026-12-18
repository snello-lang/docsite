---
title: "43. Bytes as text and as layouts: encoding/hex, encoding/base64 and encoding/binary"
description: "Bytes leave a program in two ways."
---
Bytes leave a program in two ways. As text, where only printable characters travel: a hash in a log line, a key in a configuration file, a token in a URL. And as a layout, where a file format or a network protocol says which byte means what: a header of a magic number, a version and a length, in a stated byte order. `encoding/hex` and `encoding/base64` write bytes as text and read them back; `encoding/binary` writes numbers, and arrays and structs of them, as a layout, and reads them back.

None of the three stops the program. A buffer too short is `None`, `false` or an error; text that does not decode, and input that ends too soon, are errors that say why and where.
