---
title: "48.5. Arrays of a length parameter's length"
description: "An array [N]T is written empty when T has a zero value, or filled with one Copy value by make([N]T, v)."
---
An array `[N]T` has a zero value when `T` has one: `N` zeros, or `N` empty options. It is written empty:

```snello
# package main
#
# func zeros<T, N: int>() {
xs := [N]int{}                         // N zeros
slots := [N]T?{}                       // N times None, for any T
# }
#
# func main() {
# 	zeros<string, 3>()
# }
```

Two forms are refused:

- `[N]T{}` with `T` a type parameter, since `T` has no zero value. The message is `[N]T has no zero value`, with `why: T has none`.
- A literal with elements, since how many fit depends on the instance.

## Filling an array with make

To fill an array with one value, `make` takes the array type and the value:

```snello
# package main
#
# func filled<T: Copy, N: int>(fill T) {
spaces := make([8]byte, ' ')           // eight spaces
items := make([N]T, fill)              // N copies of fill
# }
#
# func main() {
# 	filled<int, 3>(7)
# }
```

Each slot gets a copy of the value's bits, so the element must be `Copy`. A string would be cloned `N` times, which `make` would hide, so it is refused with `make([2]string, v) copies v into every slot, so the element is Copy`, and `why: string is not`.

`make` is what lets a library keep its items side by side with a count, in place, for any `Copy` element, and lend the ones in use as a slice:

```snello
# package main
#
struct Stack<T: Copy, N: int> {
	items [N]T
	count int
}

func NewStack<T: Copy, N: int>(fill T) Stack<T, N> {
	return Stack<T, N>{items: make([N]T, fill)}
}

func (s ref Stack<T, N>) Items() ref []T {
	return ref s.items[0:s.count]      // the items in use, side by side
}
#
# func main() {
# 	s := NewStack<int, 4>(0)
# 	_ = s.Items()
# }
```
