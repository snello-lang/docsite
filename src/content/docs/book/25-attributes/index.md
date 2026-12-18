---
title: "25. Attributes"
description: "Attributes in Snello: typed constants written on a field, a variant or a type, which a reflecting function reads while the program is compiled."
---
An attribute is a typed constant written on a field, a variant or a type, for a [reflecting function](/book/24-reflection/) to read while the program is compiled. A program declares its own attributes, and a library declares its own, side by side on one field:

```snello
# package main
#
# import (
# 	"encoding/json"
# 	"fmt"
# 	"strings"
# )
#
type Usage string impl Attribute                     // a line of help
struct Range impl Attribute { min int; max int }     // the bounds of a number
struct Secret impl Attribute {}                      // a value never printed

struct Options {
	Port    int = 8080   @Usage("the port to listen on") @Range{min: 1, max: 65535} @json.Name("port")
	Verbose bool         @Usage("print each request")
	Token   string       @Secret @json.Skip
}
#
# // usage writes a line for each field with a Usage, and marks a secret.
# func usage<T>() string {
# 	var b strings.Builder
# 	match T {
# 		struct => {
# 			for f := range fields(T) {
# 				match attr(f, Usage) {
# 					Some(u) => b.WriteString("  -" + f.name + "  " + string(u) + "\n"),
# 					None => b.WriteString("  -" + f.name + if attr(f, Secret).IsSome() { "  (secret)\n" } else { "\n" }),
# 				}
# 			}
# 		},
# 		_ => {},
# 	}
#
# 	return b.String()
# }
#
# // check returns the first field whose value is out of its Range.
# func check<T>(v ref T) string? {
# 	match T {
# 		struct => {
# 			for f := range fields(T) {
# 				match attr(f, Range) {
# 					Some(r) => match f.type {
# 						int => {
# 							if v.[f] < r.min || v.[f] > r.max {
# 								return Some(f.name)
# 							}
# 						},
# 						_ => {},
# 					},
# 					None => {},
# 				}
# 			}
# 		},
# 		_ => {},
# 	}
#
# 	return None
# }
#
# func main() {
# 	fmt.Println(usage<Options>())
# 	o := Options{Port: 70000, Verbose: true, Token: "t".Clone()}
# 	fmt.Println(check(ref o))
# 	fmt.Println(json.Marshal(ref o))
# }
```

```text
  -Port  the port to listen on
  -Verbose  print each request
  -Token  (secret)

Some("Port")
Ok("{\"port\":70000,\"Verbose\":true}")
```

Each attribute has its reader, and none sees the others' attributes:

- the program's `usage<T>` reads `Usage` and `Secret` to print its help;
- its `check<T>` reads `Range` to refuse a value out of bounds;
- `encoding/json` reads `json.Name` and `json.Skip`.

Each reader is written once, as a generic function over any struct. [Reading one](/book/25-attributes/05-reading-one/) shows `usage<T>` and `check<T>`. The compiler writes the help text and the bounds into the code it compiles for `Options` as constants. Nothing of an attribute is kept when the program runs.

This chapter shows how to declare an attribute, where to write one, how a reflecting function reads it, what the compiler refuses, and `Align`, the one attribute the compiler reads itself. By its end you can attach your own typed data to a type's fields and read it in a function that works on every type.

The reasoning behind attributes is in the design note [Reflection at compile time](https://github.com/snello-lang/snello/blob/main/_docs/design/11-reflection-at-compile-time.md#8-attributes).
