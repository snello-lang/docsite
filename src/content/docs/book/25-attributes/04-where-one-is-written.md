---
title: "25.4. Where one is written"
description: "A library knows where it reads each of its attributes, and says so where it declares the type, by listing FieldAttribute, VariantAttribute or TypeAttribute…"
---
A library knows where it reads each of its attributes, and says so where it declares the type, by listing `FieldAttribute`, `VariantAttribute` or `TypeAttribute` in place of `Attribute`: predeclared traits that refine it, one for each place. `encoding/json` declares `struct Skip impl FieldAttribute {}` and `type Name string impl FieldAttribute, VariantAttribute`, so `@json.Skip` written on a struct, where json would never look for it, is an error, not an attribute passed over in silence:

```snello ignore
struct Server @json.Skip { Host string }   // ERROR "json.Skip is not written on a type: it lists FieldAttribute"
```

A variant's field is a field. A type that lists only `Attribute`, as `Usage` above does, is written on any of the three. Java's `@Target` and C#'s `AttributeUsage` say the same with an annotation on the annotation; here it is a trait the type lists, as `Reflect` and `Attribute` are.
