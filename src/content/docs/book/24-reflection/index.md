---
title: "24. Reflection at compile time"
description: "A generic function can look at the type it was given: which kind of type it is, a struct's fields by name, an enum's variants."
---
A generic function can look at the type it was given: which kind of type it is, a struct's fields by name, an enum's variants. One function then serves every type:

```snello ignore
func Show<T>(v ref T) string {
	return match T {
		int => strconv.Itoa(v),
		string => v.Clone(),
		[]E => "a list of " + strconv.Itoa(len(v)),
		struct => {
			s := "{"
			for f := range fields(T) {          // written out once per field
				s += f.name + ":" + Show(ref v.[f]) + " "
			}
			s + "}"
		}
		_ => "?",
	}
}
```

`Show(ref Point{x: 1, y: 2})` gives `{x:1 y:2 }`, and no line of `Show` names `Point`. All of it happens while the program is compiled: for `Point`, the compiler keeps the `struct` arm and writes the loop out twice, once for `x` and once for `y`, as if `Show<Point>` had been written by hand for `Point`. Nothing describes a type when the program runs.

[`compiler/internal/backendtest/testdata/reflect.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/reflect.snello) is the program this chapter is cut from, built in release and debug builds, and [`std/encoding/json`](https://github.com/snello-lang/snello/tree/main/std/encoding/json) is the library written this way.
