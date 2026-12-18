---
title: "25.2. Declaring an attribute"
description: "How a type becomes an attribute by listing Attribute, and the constants of such a type that may be written as an attribute."
---
A type is an attribute when it lists the predeclared marker trait `Attribute`, as a type opens itself to reflection by listing `Reflect`. The `Usage`, `Range` and `Secret` of the [chapter's opening](/book/25-attributes/) are attributes, and so are `encoding/json`'s `Name`, `OmitEmpty` and `Skip`.

An attribute is any [constant](/book/21-constants/) of such a type:

- a conversion of a string, `Usage("the port")`;
- a struct literal whose fields are constants, `Range{min: 1, max: 65535}`;
- a constant's name, `@Percent` for `const Percent = Range{min: 0, max: 100}`.

A struct with no fields is written by its name alone, `@Secret`.
