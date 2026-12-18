---
title: "22.4. Passing a slice on"
description: "..."
---
`...` after a call's last argument passes a slice as the variadic parameter, as the only argument after the fixed ones:

- for `...T` the slice is a `[]T`, and it moves in: the function owns the caller's slice, and nothing is copied;
- for `...ref T` the slice is lent, or is a `ref []T` already, so one variadic function passes its arguments on to another for nothing:

```snello ignore
func Bracket(parts ...ref string) string { return "[" + Join("|", parts...) + "]" }
```

`one(xs...)` on a function with no variadic parameter is refused, and so are more arguments before `...` than the fixed ones, `sum(1, xs...)` for `sum(xs ...int)`. A built-in, `print(xs...)`, a variant, `Some(xs...)`, a conversion and the library's printing functions take no slice either.
