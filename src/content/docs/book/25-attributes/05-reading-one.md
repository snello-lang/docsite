---
title: "25.5. Reading one"
description: "How a reflecting function reads an attribute with attr(x, A), decided while the program is compiled, and reads a field as the type its match took."
---
A reflecting function reads an attribute with the predeclared `attr(x, A)`. It gives the attribute of type `A` written on `x`, as an `A?`, or `None` when none is written.

`x` is one of these:

- a part that a loop over `fields(T)` or `variants(T)` gives;
- a type parameter that an arm matched as a struct or an enum.

```snello
# package main
#
# import (
# 	"fmt"
# 	"strings"
# )
#
# type Usage string impl Attribute
# struct Secret impl Attribute {}
#
# struct Options {
# 	Port    int = 8080 @Usage("the port to listen on")
# 	Verbose bool       @Usage("print each request")
# 	Token   string     @Secret
# }
#
func usage<T>() string {
	var b strings.Builder
	match T {
		struct => {
			for f := range fields(T) {
				match attr(f, Usage) {
					Some(u) => b.WriteString("  -" + f.name + "  " + string(u) + "\n"),
					None => b.WriteString("  -" + f.name + if attr(f, Secret).IsSome() { "  (secret)\n" } else { "\n" }),
				}
			}
		}
		_ => {},
	}

	return b.String()
}
#
# func main() {
# 	fmt.Println(usage<Options>())
# }
```

Which attribute `attr` gives is decided while the program is compiled. For the `Options` of the [chapter's opening](/book/25-attributes/), in each copy of the loop, `attr(f, Usage)` is written as a constant: `Some(Usage("the port to listen on"))` for `Port`, and `None` for `Token`. Nothing about attributes is looked up when the program runs.

The code around it runs as any code does. `usage<Options>()` writes its help with `WriteString` when it is called. Its `match` is on that constant, which an optimizing build of the C compiler or LLVM may fold, as it may fold any match on a constant.

A field's value is read as the type a match on its type took. So `check` compares a field with its bounds only where the field is an `int`:

```snello
# package main
#
# import "fmt"
#
# struct Range impl Attribute { min int; max int }
#
# struct Options {
# 	Port    int = 8080 @Range{min: 1, max: 65535}
# 	Verbose bool
# }
#
# // check returns the first field whose value is out of its Range.
# func check<T>(v ref T) string? {
# 	match T {
# 		struct => {
# 			for f := range fields(T) {
match attr(f, Range) {
	Some(r) => match f.type {
		int => {
			if v.[f] < r.min || v.[f] > r.max {
				return Some(f.name)
			}
		}
		_ => {},
	},
	None => {},
}
# 			}
# 		},
# 		_ => {},
# 	}
#
# 	return None
# }
#
# func main() {
# 	fmt.Println(check(ref Options{Port: 70000, Verbose: true}))
# }
```

An instance of a generic type reads its declaration's attributes: `Pair<int>` and `Pair<string>` have the attributes written on `Pair`.
