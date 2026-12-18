---
title: "48.5. Arrays of a length parameter's length"
description: "An array [N]T has a zero value when T has one: N zeros, or N empty options."
---
An array `[N]T` has a zero value when `T` has one: `N` zeros, or `N` empty options. It is written empty:

```snello ignore
xs := [N]int{}                         // N zeros
slots := [N]T?{}                       // N times None, for any T
```

`[N]T{}` with `T` a type parameter is refused, since `T` has no zero value (`[N]T has no zero value: T has none`), and so is a literal with elements, since how many fit depends on the instance.

To fill an array with one value, `make` takes the array type and the value:

```snello ignore
spaces := make([8]byte, ' ')           // eight spaces
items := make([N]T, fill)              // N copies of fill
```

Each slot gets a copy of the value's bits, so the element must be `Copy`: a string would be cloned `N` times, which `make` would hide, so it is refused, `make([2]string, v) copies v into every slot, so the element is Copy: string is not`.

`make` is what lets a library keep its items side by side with a count, in place, for any `Copy` element, and lend the ones in use as a slice:

```snello ignore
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
```
