---
title: "26. Functions of a type"
description: "Some functions belong to a type but have no value of it to work on: a constructor that makes one, Point.Of(1, 2), a parser that turns text into one,…"
---
Some functions belong to a type but have no value of it to work on: a constructor that makes one, `Point.Of(1, 2)`, a parser that turns text into one, `Duration.Parse("5s")`, a decoder that turns JSON into one. A method cannot be one of them, since a method is called on a value that already exists, and making that value is the whole job. Snello lets a type have such functions, written with **the type's name, a dot and the function's name**, as they are called:

```snello ignore
struct Point {
	x int
	y int
}

func Point.Of(x int, y int) Point { return Point{x: x, y: y} }

func Point.Diag(n int) Point { return Point.Of(n, n) }

p := Point.Diag(5)                        // {5 5}
```

A function of a type is an ordinary function, checked and compiled as any is and called directly. It is not a constructor in the sense of other languages: Snello still makes a value with a literal, `Point{x: 1, y: 2}`, and nothing runs on its own when a value is made. The function only lives under the type's name, where a reader finds it, rather than in the package beside every other type's, `NewPoint`, `ParsePoint`. [`compiler/internal/backendtest/testdata/type-funcs.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/type-funcs.snello) is the program this chapter is cut from, built in release and debug builds.
