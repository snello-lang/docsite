---
title: "22.4. Passing a slice on"
description: "How ... after a call's last argument passes a slice as the variadic parameter, moved for ...T and lent for ...ref T, and where it is refused."
---
`...` after a call's last argument passes a slice as the variadic parameter. It is the only argument after the fixed ones:

- for `...T`, the slice is a `[]T`, and it moves in: the function owns the caller's slice, and nothing is copied;
- for `...ref T`, the slice is lent, or is a `ref []T` already. So one variadic function passes its arguments on to another for nothing:

```snello
# package main
#
# import "fmt"
#
# func Join(sep string, parts ...ref string) string {
# 	out := ""
# 	for i, p := range parts {
# 		if i > 0 {
# 			out = out + sep
# 		}
#
# 		out = out + p
# 	}
#
# 	return out
# }
#
func Bracket(parts ...ref string) string { return "[" + Join("|", parts...) + "]" }
#
# func main() {
# 	fmt.Println(Bracket("a", "b"))
# }
```

The compiler refuses `...` in these places:

- on a function with no variadic parameter, `one(xs...)`;
- after more arguments than the fixed ones, `sum(1, xs...)` for `sum(xs ...int)`;
- on a built-in, `print(xs...)`, a variant, `Some(xs...)`, a conversion, and the library's printing functions, which take no slice.
