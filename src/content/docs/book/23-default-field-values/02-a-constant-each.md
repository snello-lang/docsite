---
title: "23.2. A constant each"
description: "What a field's default may be: a constant expression of the field's type, and the defaults the compiler refuses, with their messages."
---
A default is a constant expression of the field's type, as a [constant's value](/book/21-constants/02-what-a-constant-is-made-of/) is: literals, other constants, operators and conversions between number types, and a struct literal of constant fields.

A struct constant is no part of another constant's expression. So a default writes the literal, `at Point = Point{x: 5}`, not `at Point = Origin` for `const Origin = Point{x: 5}`.

```snello
# package main
#
# import "fmt"
#
# type Mode u16
#
# struct Point {
# 	x int = 1
# 	y int = 2
# }
#
const Base = 8000

struct Options {
	port  int = Base + 80
	mode  Mode = 0o644          // a type declared over a number type
	ratio f64 = 1.0 / 4.0
	level int = -1
	at    Point = Point{x: 5}   // a struct constant; y takes Point's own default
}
#
# func main() {
# 	o := Options{}
# 	fmt.Println(o.port, o.mode, o.ratio, o.level, o.at.x, o.at.y)
# }
```

The compiler computes each default once, when it checks the struct. It refuses a default that is not a constant, or not of the field's type:

| Refused | The message |
|---|---|
| `n int = size()` | `size() is not constant` |
| `n int = count`, `count` a `var` | `count is not constant` |
| `n int = "four"` | `the default of n is an int, and "four" is a string` |
| `w, h int = 1` | `a default for each field: 2 names but 1 default` |
| `item T = 0` in `struct Box<T>` | `a field of type T takes no default: no constant has every type a type parameter stands for` |
| `var name string = "x"` in a trait | `a trait field takes no default: the type that implements the trait gives the field its value` |

Fields declared together take one default each, `w, h f64 = 1.0, 2.0`, or none.

A generic struct's other fields keep their defaults. `struct Box<T> { item T; count int = 3 }` gives every `Box<string>` and every `Box<f64>` a count of 3.
