---
title: "25.4. Where one is written"
description: "How a library says where each of its attributes may be written, with FieldAttribute, VariantAttribute or TypeAttribute."
---
A library knows where it reads each of its attributes. It says so where it declares the type, by listing `FieldAttribute`, `VariantAttribute` or `TypeAttribute` in place of `Attribute`. These are predeclared traits that refine `Attribute`, one for each place.

`encoding/json` declares `struct Skip impl FieldAttribute {}` and `type Name string impl FieldAttribute, VariantAttribute`. So `@json.Skip` written on a struct, where json would never look for it, is an error, not an attribute passed over in silence:

```snello compile_fail
# package main
#
# import "encoding/json"
#
struct Server @json.Skip { Host string }   // ERROR "json.Skip is not written on a type"
#
# func main() {}
```

A variant's field is a field.

A type that lists only `Attribute`, as the `Usage` of the [chapter's opening](/book/25-attributes/) does, is written on any of the three.

Java's `@Target` and C#'s `AttributeUsage` say the same with an annotation on the annotation. Here it is a trait the type lists, as `Reflect` and `Attribute` are.
