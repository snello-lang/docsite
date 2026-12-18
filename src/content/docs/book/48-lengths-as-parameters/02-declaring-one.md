---
title: "48.2. Declaring one"
description: "A type parameter bounded by int is a length, and a struct, enum, function, method or trait may take one."
---
A type parameter bounded by `int` is a length. It may be a parameter of a struct, an enum, a function, a method or a trait, anywhere in the list:

```snello
# package main
#
struct Grid<N: int> {
	cells [N][N]byte
}

enum Reading<N: int> {
	Samples(values [N]int)
	Missing
}
#
# func main() {
# 	g := Grid<3>{}
# 	var r Reading<2> = Missing
# }
```

`int` is the only bound a length takes; any other is refused:

```snello ignore
struct Window<N: u8> { at int }        // ERROR "a length parameter is bounded by int alone"
struct Box<T: string> { at int }       // ERROR "string is not a trait"
                                       // why: a type parameter is bounded by traits, or by int for a length
```
