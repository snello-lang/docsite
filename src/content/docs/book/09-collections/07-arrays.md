---
title: "9.7. Arrays"
description: "An array, [4]int, is a value of a fixed length: how to write one, what it shares with a slice and what it does not, and how to slice it."
---
An array, `[4]int`, is a value of a fixed length:

- `var` gives it the zero value.
- A literal lists its elements in order; `[3]int{1, 2}` leaves the rest zero.
- It is indexed to read and write, with the same bounds check as a slice.
- It is copied whole on assignment, so a struct of arrays is `Copy` when its elements are.
- `len` and `cap` are its length.
- It prints as a slice does, `[0 5 10 0]`.
- It is cloned element by element inside a type that lists `Clone`, and drops each element that needs it.

It is not a slice. It is not pushed to or ranged over yet. An array is not `Eq` or `Hash` by structure, so a struct holding one writes its own `Eq`.

## Slicing an array

An array a variable, field or element holds is sliced as a slice is. `buf[i:]` is a `ref []T` view of part of it, and `mut buf[i:]` a `mut []T` one. They borrow the array for as long as they live. So the array is not moved or assigned meanwhile, and a view of a local array never outlives its function.

That is how a function writes into a buffer on its stack and copies the part it wrote once. This one appends the digits of a number:

```snello title="digits.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func appendDigits(out mut []byte, n int) {
var buf [65]byte
i := len(buf)
for n >= 10 {
	i--
	buf[i] = byte('0' + n%10)
	n /= 10
}

i--
buf[i] = byte('0' + n)
out.Extend(ref buf[i:])
# }
#
# func main() {
# 	out := []byte{}
# 	appendDigits(mut out, 2026)
# 	fmt.Println(string(out))
# }
```

An array no variable holds, a call's result by value or a literal, is not sliced, since its elements end with the statement. One a call returns borrowed, `first(ref rows)[1:]`, lies in a variable and is sliced.

A view never grows: `Push`, `Grow` and `Extend` on it stop the program.

The [matrix example](https://github.com/snello-lang/snello/blob/main/examples/matrix/matrix.snello), whose `Mat4` holds a `[16]f64`, uses arrays this way.
