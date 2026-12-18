---
title: "24.6. Refusing a type: refuse"
description: "How a reflecting function refuses a type it cannot handle with refuse, which the compiler reports for each type that reaches it."
---
A reflecting function that cannot handle a type says so where the program is compiled, with `refuse`.

`refuse` takes a message the compiler knows: string constants and the names of parts, joined with `+`. The compiler reports it, with the chain of calls that led there, for each type whose instance reaches it.

Here a program declares an attribute of its own, `Mark`, and a function that takes an enum with `Mark` only when every field of it is named:

```snello compile_fail
# package main
#
# import "fmt"
#
struct Mark impl TypeAttribute {}

enum Shape @Mark {
	Dot
	Circle(r f64)
	Pair(int, int)
}

struct Point {
	X int
	Y int
}

func Need<T>() int {
	return match T {
		enum => match attr(T, Mark) {
			Some(_) => {
				for c := range variants(T) {
					for f := range fields(c) {
						match f.name {
							"" => refuse("Need wants named fields: " + c.name + " has an unnamed one"),
							_ => {},
						}
					}
				}

				1
			}
			None => 0,
		},
		_ => refuse("Need takes an enum"),
	}
}
#
# func main() {
# 	fmt.Println(Need<Shape>())
# }
```

- `Need<Shape>()` is refused with `Need<Shape>: Need wants named fields: Pair has an unnamed one`.
- `Need<Point>()` is refused with `Need<Point>: Need takes an enum`.

A function of another package is named with its package before it, as json's functions are in `json.Marshal<Shape>, json.writeValue<Shape>`.

For each type, and each copy of a loop, the compiler decides the matches whose answer it knows:

- a match on a type, as before;
- a match on `attr(x, A)`, whose arm `Some` is taken when `A` is written on `x`, and `None` when it is not;
- a match on a part's name, `c.name` or `f.name`, against string literals.

So a `refuse` in an arm that one type takes and another does not refuses the one type alone. An enum without `Mark` passes `Need` above.

A match with a guard, or a match on anything else, is left to the program to decide when it runs, and every arm of it counts as reached.

Outside a generic function, `refuse` is reached by every program that holds it, and is reported where it is written, `refuse("not on this platform")`.

Like `panic`, `refuse` is no value, so it stands where any value is wanted. It never runs: a program the compiler lets pass holds it only on paths no instance takes.
