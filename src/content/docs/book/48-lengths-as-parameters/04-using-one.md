---
title: "48.4. Using one"
description: "Inside its declaration a length is an int value and an array length, but not a constant, and an array length is never arithmetic on it."
---
Inside the declaration, `N` is an `int`, the length the instance gave. It is used as any value, `r.count == N`, `i % N`, and as an array's length in a type, `[N]T`, `[N][N]f64`.

It is not a constant of the language, since the declaration is checked once for every length it may be given:

```snello compile_fail
# package main
#
# func halves<N: int>() int {
const half = N / 2                     // ERROR "N is a length each instance gives, not a constant"
# 	return 0
# }
#
# func values<N: int>() int {
half := N / 2                          // fine: a value
# 	return half
# }
#
# func main() {
# 	_ = halves<4>()
# 	_ = values<4>()
# }
```

In a type, an array's length is `N` itself or a constant. `[N * 2]T` is refused, since telling whether two such types are the same would mean proving two expressions equal for every `N`:

```snello compile_fail
# package main
#
struct Twice<T, N: int> {
	both [N * 2]T                      // ERROR "an array's length in a generic declaration is a length parameter or a constant"
}
#
# func main() {}
```

Give the other length a parameter of its own, `M: int`, instead.
