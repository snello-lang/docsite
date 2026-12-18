---
title: "22. Variadic functions"
description: "A function's last parameter may take any number of arguments."
---
A function's last parameter may take any number of arguments. It comes in two forms, and the form says what happens to the arguments, as every parameter says it: `...T` takes them, `...ref T` borrows them for the call.

```snello ignore
func Sum(xs ...int) int {
	total := 0
	for _, x := range xs {
		total += x
	}

	return total
}

func Join(sep string, parts ...ref string) string { ... }

Sum()                     // 0
Sum(1, 2, 3)              // 6
Sum(nums...)              // the slice itself
Join(", ", ref a, b)      // each lent for the call
Join(", ", words...)      // the slice lent
```

[`compiler/internal/backendtest/testdata/variadic.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/variadic.snello) is the program this chapter is cut from, run in release and debug builds.
