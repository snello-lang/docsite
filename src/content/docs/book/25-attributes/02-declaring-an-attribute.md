---
title: "25.2. Declaring an attribute"
description: "A type is an attribute when it lists the predeclared marker trait Attribute, as a type opens itself to reflection by listing Reflect: Usage, Range and…"
---
A type is an attribute when it lists the predeclared marker trait `Attribute`, as a type opens itself to reflection by listing `Reflect`: `Usage`, `Range` and `Secret` above, or `encoding/json`'s `Name`, `OmitEmpty` and `Skip`. An attribute is any constant of such a type (chapter 21): a conversion of a string, `Usage("the port")`, a struct literal whose fields are constants, `Range{min: 1, max: 65535}`, or a constant's name, `@Percent` for `const Percent = Range{min: 0, max: 100}`. A struct with no fields is written by its name alone, `@Secret`.
