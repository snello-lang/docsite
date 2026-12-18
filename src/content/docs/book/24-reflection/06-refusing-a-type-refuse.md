---
title: "24.6. Refusing a type: refuse"
description: "A reflecting function that cannot handle a type says so where the program is compiled, with refuse."
---
A reflecting function that cannot handle a type says so where the program is compiled, with `refuse`. It takes a message the compiler knows, string constants and parts' names joined with `+`, and is reported, with the chain of calls that led there, for each type whose instance reaches it. Here a program declares an attribute of its own, `Mark`, and a function that takes an enum with `Mark` only when every field of it is named:

```snello ignore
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
```

`Need<Shape>()` is refused with `Need<Shape>: Need wants named fields: Pair has an unnamed one`, and `Need<Point>()` with `Need<Point>: Need takes an enum`. A function of another package is named with its package before it, as json's are in `json.Marshal<Shape>, json.writeValue<Shape>`. The compiler decides, for each type and each copy of a loop, the matches whose answer it knows: a match on a type, as before; a match on `attr(x, A)`, whose arm `Some` is taken when `A` is written on `x` and `None` when it is not; and a match on a part's name, `c.name` or `f.name`, against string literals. So a `refuse` in an arm one type takes and another does not refuses the one alone, and an enum without `Mark` above passes. A match with a guard, or one on anything else, is left to the program to decide when it runs, and every arm of it counts as reached.

Outside a generic function, `refuse` is reached by every program that holds it and is reported where it is written, `refuse("not on this platform")`. It is no value, as `panic` is, so it stands where any value is wanted, and it never runs: a program the compiler lets pass holds it only on paths no instance takes.
