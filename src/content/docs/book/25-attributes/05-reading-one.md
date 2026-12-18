---
title: "25.5. Reading one"
description: "A reflecting function reads an attribute with the predeclared attr(x, A), which gives the attribute of type A written on x, an A?, or None when none is written."
---
A reflecting function reads an attribute with the predeclared `attr(x, A)`, which gives the attribute of type `A` written on `x`, an `A?`, or `None` when none is written. `x` is a part a loop over `fields(T)` or `variants(T)` gives, or a type parameter an arm matched as a struct or an enum:

```snello ignore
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
```

Which attribute `attr` gives is decided while the program is compiled: in each copy of the loop, `attr(f, Usage)` is written as a constant, `Some(Usage("the port to listen on"))` for `Port` and `None` for `Token`, and nothing about attributes is looked up when the program runs. The code around it runs as any code does: `usage<Options>()` writes its help with `WriteString` when it is called, and its `match` is on that constant, which an optimizing build of the C compiler or LLVM may fold, as it may any match on a constant. A field's value is read as the type a match on its type took, so `check` compares a field with its bounds only where the field is an `int`:

```snello ignore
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
```

An instance of a generic type reads its declaration's attributes: `Pair<int>` and `Pair<string>` have the attributes written on `Pair`.
