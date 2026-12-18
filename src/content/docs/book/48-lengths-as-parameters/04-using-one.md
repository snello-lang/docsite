---
title: "48.4. Using one"
description: "Inside the declaration, N is an int, the length the instance gave: it is used as any value, r.count == N, i % N, and as an array's length in a type, [N]T,…"
---
Inside the declaration, `N` is an `int`, the length the instance gave: it is used as any value, `r.count == N`, `i % N`, and as an array's length in a type, `[N]T`, `[N][N]f64`.

It is not a constant of the language, since the declaration is checked once for every length it may be given:

```snello ignore
const half = N / 2                     // ERROR "N is a length each instance gives, not a constant: use it as a value"
half := N / 2                          // fine: a value
```

In a type, an array's length is `N` itself or a constant. `[N * 2]T` is refused, since telling whether two such types are the same would mean proving two expressions equal for every `N`:

```snello ignore
struct Twice<T, N: int> {
	both [N * 2]T                      // ERROR "an array's length in a generic declaration is a length parameter or a constant"
}
```

Give the other length a parameter of its own, `M: int`, instead.
