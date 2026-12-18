---
title: "21.3. Its type"
description: "A constant's literals take their type from the constant, as every literal takes its type from its context: Limit above is a u8, and KB is an int, since…"
---
A constant's literals take their type from the constant, as every literal takes its type from its context: `Limit` above is a `u8`, and `KB` is an `int`, since nothing says otherwise. A float literal is an `f64`, a character a `rune`, unless the constant gives another type: `const Comma byte = ','` is a `byte`, which `WriteByte` takes and a byte of a string compares with, as `encoding/json` names JSON's punctuation. Arithmetic is between values of one type, as everywhere, so `const MB i64 = KB * KB` is refused while `KB` is an `int`, `MB is an i64, and KB * KB is an int`, and is written `i64(KB) * i64(KB)`.
