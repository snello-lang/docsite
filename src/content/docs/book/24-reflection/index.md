---
title: "24. Reflection at compile time"
description: "Reflection in Snello: a generic function looks at the type it was given, its kind, a struct's fields, an enum's variants, while the program is compiled."
---
A generic function can look at the type it was given: which kind of type it is, a struct's fields by name, an enum's variants. One function then serves every type:

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# struct Point {
# 	x int
# 	y int
# }
#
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
#
# func main() {
# 	fmt.Println(Show(ref Point{x: 1, y: 2}))
# }
```

```text
{x:1 y:2 }
```

`Show(ref Point{x: 1, y: 2})` gives `{x:1 y:2 }`, and no line of `Show` names `Point`.

All of it happens while the program is compiled. For `Point`, the compiler keeps the `struct` arm and writes the loop out twice, once for `x` and once for `y`, as if `Show<Point>` had been written by hand for `Point`. Nothing describes a type when the program runs.

This chapter shows how a function matches on a type, walks a struct's fields and an enum's variants, builds a value from its fields, and refuses a type it cannot handle. It ends with `encoding/json`, a library written this way. By its end you can write one function, such as an encoder or a printer, that works on every type of your program.

The source of [`encoding/json`](https://github.com/snello-lang/snello/tree/main/std/encoding/json) is in Snello's repository. The reasoning behind reflection is in the design note [Reflection at compile time](https://github.com/snello-lang/snello/blob/main/_docs/design/11-reflection-at-compile-time.md).
