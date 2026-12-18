---
title: "25.3. Writing one"
description: "An attribute is written after what it is about:"
---
An attribute is written after what it is about:

- **a field**, after its type and its default: `Port int = 8080 @Usage("the port")`; fields declared together, `w, h int @Range{min: 0, max: 9}`, take it each;
- **a variant**, after its name and fields, and a variant's field after its type: `Circle(r f64 @json.Name("radius")) @json.Name("circle")`;
- **a struct or an enum**, after its name, its type parameters and what it lists, before its body: `struct Options impl Reflect @Usage("the server's options") { ... }`.

Several are written one after another, and two of one type on one declaration are refused. A composite literal before a body is written in parentheses, `struct S @(Range{min: 1, max: 9}) { ... }`, as Go writes one in an `if` condition, since the `{` there opens the body. One field carries the attributes of the program and of each library it uses, since each is its own type: `Port` above carries three.
