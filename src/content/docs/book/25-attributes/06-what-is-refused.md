---
title: "25.6. What is refused"
description: "The attributes the compiler refuses, with its messages, and why an attribute is never written on a function, a method, a parameter or a package."
---
The compiler refuses an attribute that is not a constant of an attribute's type, or that is written where it does not belong:

| Written | Refused with |
|---|---|
| `Port int @5` | `a value of type int is not an attribute: an attribute's type lists Attribute` |
| `Port int @Plain("x")`, `Plain` not listing `Attribute` | `a value of type Plain is not an attribute` |
| `Port int @Range`, a struct with fields | `Range is a type: write a value of it, the attribute, as a constant` |
| `Port int @Usage(text)`, `text` a variable | `text is not constant` |
| `Port int @Usage("a") @Usage("b")` | `Usage is given twice` |
| `attr(f, Plain)` | `Plain is not an attribute's type` |
| `struct Server @json.Skip { ... }`, an attribute of fields on a type | `json.Skip is not written on a type: it lists FieldAttribute` |
| `struct G<T> impl Attribute { v T }`, `enum E impl Attribute { ... }` | `G cannot be an attribute: an attribute is a constant, a number, a string, a bool or a struct of them, and not generic` |
| `attr(T, Usage)` outside an arm `struct` or `enum` | `attr reads the attributes of a part a loop over fields or variants gives, attr(f, ...), or of a type parameter a struct or enum arm matched, attr(T, ...)` |

An attribute is not written on a function, a method, a parameter or a package. What reflection reads is the data a type is made of. An attribute on a function would ask for code that runs on functions, which nothing in Snello does.
