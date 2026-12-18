---
title: "22. Variadic functions"
description: "Variadic functions in Snello: a last parameter that takes any number of arguments, either taking them with ...T or borrowing them with ...ref T."
---
A function's last parameter may take any number of arguments. It comes in two forms, and the form says what happens to the arguments, as every parameter says it:

- `...T` takes them;
- `...ref T` borrows them for the call.

```snello
# package main
#
func Sum(xs ...int) int {
	total := 0
	for _, x := range xs {
		total += x
	}

	return total
}

func Join(sep string, parts ...ref string) string {
	out := ""
	for i, p := range parts {
		if i > 0 {
			out = out + sep
		}

		out = out + p
	}

	return out
}
#
# func main() {
# 	nums := []int{4, 5}
# 	a, b := "x".Clone(), "y".Clone()
# 	words := []string{"p".Clone(), "q".Clone()}

Sum()                     // 0
Sum(1, 2, 3)              // 6
Sum(nums...)              // the slice itself
Join(", ", ref a, b)      // each lent for the call
Join(", ", words...)      // the slice lent
# }
```

This chapter shows what each form does with the arguments, how to pass a slice on as the arguments, and how variadic functions work with types, generics, methods, `spawn` and `defer`. By its end you can write a function that takes any number of arguments, and choose whether it owns them or borrows them.

The reasoning behind variadic functions is in the design note [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md#variadic-functions).
