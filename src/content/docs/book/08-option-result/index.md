---
title: "8. Option, Result, ? and ??"
description: "How Snello writes a value that may be absent, T?, and an operation that may fail, Result<T, E>, and how match, ? and ?? take them apart."
---
Snello has no `nil`. A value that may be absent has an optional type, and an operation that may fail returns a result. Both are enums the language knows, so `match` takes them apart like any enum. Two operators, `?` and `??`, handle the common cases in one character or two.

This chapter shows how to write optionals and results, take them apart with `match` and `if`, use their methods, and pass a failure up or replace it with a value.
