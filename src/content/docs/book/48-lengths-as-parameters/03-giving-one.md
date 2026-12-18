---
title: "48.3. Giving one"
description: "A length is given as a constant, or found from the arguments of a call as a type is."
---
The length is a constant: a number, the name of a constant, or a constant expression in parentheses. A length parameter of the declaration around it is passed on by its name:

```snello
# package main
#
# struct Ring<T, N: int> {
# 	slots [N]T?
# 	head  int
# 	count int
# }
#
# func (r mut Ring<T, N>) Pop() T? {
# 	if r.count == 0 {
# 		return None
# 	}
#
# 	v := take(mut r.slots[r.head])
# 	r.head = (r.head + 1) % N
# 	r.count--
# 	return v
# }
#
const capacity = 4

# func main() {
a := Ring<byte, 1024>{}
b := Ring<byte, capacity>{}
c := Ring<byte, (1 << 10)>{}           // the parentheses keep << out of the < >
# 	_ = Drain(mut a)
# }

func Drain<T, N: int>(r mut Ring<T, N>) int {   // N passed on to Ring
# 	n := 0
# 	for {
# 		_ = r.Pop() ?? break
# 		n++
# 	}
#
# 	return n
}
```

The parentheses are needed because `<` and `>` already close the list of type arguments.

A length must be known when the program is compiled, as an array's is:

```snello ignore
n := 4
d := Ring<byte, n>{}                   // ERROR "n is not constant"
e := Ring<byte, int>{}                 // ERROR "Ring's N is a length"
                                       // give it a constant int, not int
```

Most often the length is not written at all. A call finds it from the arguments, as it finds a type:

- `Sum(ref samples)` with a `[4]f64` gives `N` the length 4.
- `Drain(mut r)` with a `Ring<byte, 16>` gives it 16.

Two arguments that need two lengths for one parameter are refused as two types are, by the argument that does not fit.

`Ring<byte, 1024>` and `Ring<byte, (1 << 10)>` are the same type, since their lengths are equal.
