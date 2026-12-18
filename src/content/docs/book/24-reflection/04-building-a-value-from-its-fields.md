---
title: "24.4. Building a value from its fields"
description: "A literal with one loop in it builds a value of the struct's type, each field given what its line computes:"
---
A literal with one loop in it builds a value of the struct's type, each field given what its line computes:

```snello ignore
func readValue<T>(r mut Reader) Result<T, Error> {
	return match T {
		int => r.readInt(math.MinInt, math.MaxInt),
		struct => Ok(T{ for f := range fields(T) { [f]: readValue<f.type>(mut r)? } }),
		...
	}
}
```

The fields are made in order, and a `?` that leaves drops the ones already made, as in any literal. The value is built by a literal naming every field, so no zero value is made of a type without one, and no value is ever half made. A field the input leaves out can take its default, or `None` for an option:

```snello ignore
[f]: match r.findNamedValue(ref keys, f.name) {
	Some(at) => {
		r.at = at
		readValue<f.type>(mut r)?
	}
	None => match f.type {
		E? => None,
		_ => f.default ?? return Err(missingFieldError(start, f.name)),
	},
}
```

as `encoding/json` does: the object's keys are noted with where each value lies, and each field is found by its key.
