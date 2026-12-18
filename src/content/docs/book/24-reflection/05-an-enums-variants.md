---
title: "24.5. An enum's variants"
description: "How a match on an enum value takes one arm written out per variant, what a variant's name and fields are, and how a variant is built by its name."
---
In an `enum` arm, a match on the value takes one arm written out for each variant, so it covers them all:

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# 	"strings"
# )
#
# enum Shape {
# 	Dot
# 	Circle(r int)
# 	Rect(w int, h int)
# }
#
# func writeValue<T>(v ref T, out mut strings.Builder) {
# 	match T {
# 		int => out.WriteString(strconv.Itoa(v)),
enum => match v {
	for c := range variants(T) => {     // v holds the variant c in this copy
		out.WriteString(c.name)
		for f := range fields(c) {
			writeValue(ref v.[f], mut out)    // the field of the variant v holds
		}
	}
}
# 		_ => out.WriteString("?"),
# 	}
# }
#
# func main() {
# 	for _, s := range ref []Shape{Dot, Circle(2), Rect(3, 4)} {
# 		var b strings.Builder
# 		writeValue(s, mut b)
# 		fmt.Println(b.String())
# 	}
# }
```

The arm holds `v`. Its fields are read as the fields of the variant `c`, so while the arm runs, `v` is not assigned, moved or lent `mut`: `cannot assign to v: the arm written for each variant holds it, and v.[f] reads the variant it holds`. An arm that binds a variant's fields holds the value it matched in the same way.

`c.name` is the variant's name, and `fields(c)` its fields, as a struct's are. A variant's field without a name has `""` for `f.name`.

A variant is built by its constructor with one loop for its arguments: `c(for f := range fields(c) { readValue<f.type>(mut r)? })`. The variant to build from an input is found by its name, in a loop over the variants, written out once for each:

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# enum Shape {
# 	Dot
# 	Circle(r int)
# 	Rect(w int, h int)
# }
#
# struct Reader {
# 	vals []string
# 	at   int
# }
#
# func next(r mut Reader) Result<string, string> {
# 	if r.at >= len(r.vals) {
# 		return Err("out of input")
# 	}
#
# 	r.at += 1
# 	return Ok(r.vals[r.at-1].Clone())
# }
#
# func readValue<T>(r mut Reader) Result<T, string> {
# 	match T {
# 		int => {
# 			s := next(mut r)?
# 			return Ok(strconv.Atoi(ref s) ?? 0)
# 		},
# 		enum => {
# 			name := next(mut r)?
for c := range variants(T) {
	if name == c.name {
		return Ok(c(for f := range fields(c) { readValue<f.type>(mut r)? }))
	}
}
#
# 			return Err("no variant " + name)
# 		},
# 		_ => return Err("unsupported"),
# 	}
# }
#
# func main() {
# 	r := Reader{vals: []string{"Rect", "5", "6", "Dot", "Oval"}, at: 0}
# 	for i := 0; i < 3; i++ {
# 		match readValue<Shape>(mut r) {
# 			Ok(s) => fmt.Println("read", match s {
# 				Dot => "Dot",
# 				Circle(r) => "Circle " + strconv.Itoa(r),
# 				Rect(w, h) => "Rect " + strconv.Itoa(w) + " " + strconv.Itoa(h),
# 			}),
# 			Err(e) => fmt.Println("error", e),
# 		}
# 	}
# }
```
