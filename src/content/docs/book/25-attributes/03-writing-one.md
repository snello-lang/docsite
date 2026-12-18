---
title: "25.3. Writing one"
description: "Where an attribute is written: after a field, a variant, a variant's field, or a struct's or an enum's name, and how several are written."
---
An attribute is written after what it is about:

- **a field**, after its type and its default: `Port int = 8080 @Usage("the port")`. Fields declared together, `w, h int @Range{min: 0, max: 9}`, each take it.
- **a variant**, after its name and fields, and a variant's field after its type: `Circle(r f64 @json.Name("radius")) @json.Name("circle")`.
- **a struct or an enum**, after its name, its type parameters and what it lists, before its body: `struct Options impl Reflect @Usage("the server's options") { ... }`.

Several attributes are written one after another. Two of one type on one declaration are refused.

A composite literal before a body is written in parentheses, `struct S @(Range{min: 1, max: 9}) { ... }`, since the `{` there opens the body. Go writes a composite literal in an `if` condition the same way.

One field carries the attributes of the program and of each library it uses, since each is its own type. The `Port` field of the [chapter's opening](/book/25-attributes/) carries three.
