---
title: "21.3. Its type"
description: "How a constant takes its type: from its declaration, or from its literals, and why arithmetic between constants of two types is refused."
---
A constant's literals take their type from the constant, as every literal takes its type from its context. `const Limit u8 = 3 * 80` is a `u8`, and `const KB = 1 << 10` is an `int`, since nothing says otherwise.

A float literal is an `f64` and a character is a `rune`, unless the constant gives another type. `const Comma byte = ','` is a `byte`: the type `WriteByte` takes and a byte of a string compares with. This is how `encoding/json` names JSON's punctuation.

Arithmetic is between values of one type, as everywhere. While `KB` is an `int`, `const MB i64 = KB * KB` is refused, `MB is an i64, and KB * KB is an int`. Write it `i64(KB) * i64(KB)`.
