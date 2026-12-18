---
title: "24.5. An enum's variants"
description: "In an enum arm, a match on the value takes one arm written out for each variant, so it covers them all:"
---
In an `enum` arm, a match on the value takes one arm written out for each variant, so it covers them all:

```snello ignore
enum => match v {
	for c := range variants(T) => {     // v holds the variant c in this copy
		out.WriteString(c.name)
		for f := range fields(c) {
			writeValue(ref v.[f], mut out)    // the field of the variant v holds
		}
	}
}
```

The arm holds `v`: its fields are read as the variant `c`'s, so while it runs `v` is not assigned, moved or lent `mut`, `cannot assign to v: the arm written for each variant holds it`, as an arm binding a variant's fields holds the value it matched.

`c.name` is the variant's name and `fields(c)` its fields, as a struct's; a variant's field without a name has `""` for `f.name`. A variant is built by its constructor with one loop for its arguments, `c(for f := range fields(c) { readValue<f.type>(mut r)? })`, and the variant to build from an input is found by its name, in a loop over the variants written out once each:

```snello ignore
for c := range variants(T) {
	if name == c.name {
		return Ok(c(for f := range fields(c) { readValue<f.type>(mut r)? }))
	}
}
```
