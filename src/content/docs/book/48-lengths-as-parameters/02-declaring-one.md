---
title: "48.2. Declaring one"
description: "A type parameter bounded by int is a length."
---
A type parameter bounded by `int` is a length. It may be a parameter of a struct, an enum, a function, a method and a trait, anywhere in the list:

```snello ignore
struct Grid<N: int> {
	cells [N][N]byte
}

enum Reading<N: int> {
	Samples(values [N]int)
	Missing
}
```

`int` is the only bound a length takes; any other is refused:

```snello ignore
struct Window<N: u8> { at int }        // ERROR "a length parameter is bounded by int alone"
struct Box<T: string> { at int }       // ERROR "string is not a trait: a type parameter is bounded by traits, or by int for a length"
```
