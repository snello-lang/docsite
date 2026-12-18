---
title: "26. Functions of a type"
description: "Functions that belong to a type but take no value of it, such as Point.Of or a parser, how to write them, and how a trait requires one."
---
Some functions belong to a type but have no value of it to work on:

- a constructor that makes one, `Point.Of(1, 2)`;
- a parser that turns text into one, `time.PlainDate.Parse(time.DateOnly, "2026-01-31")`;
- a decoder that turns JSON into one.

A method cannot be one of them. A method is called on a value that already exists, and making that value is the whole job. Snello lets a type have such functions. You write them with **the type's name, a dot and the function's name**, as they are called:

```snello
# package main
#
# import "fmt"
#
struct Point {
	x int
	y int
}

func Point.Of(x int, y int) Point { return Point{x: x, y: y} }

func Point.Diag(n int) Point { return Point.Of(n, n) }
# func main() {

p := Point.Diag(5)                        // {5 5}
# 	fmt.Println(p)
# }
```

```text
{5 5}
```

A function of a type is an ordinary function. It is checked and compiled as any function is, and called directly.

It is not a constructor in the sense of other languages. Snello still makes a value with a literal, `Point{x: 1, y: 2}`, and nothing runs on its own when a value is made. The function only lives under the type's name, where a reader finds it, rather than in the package beside every other type's, `NewPoint`, `ParsePoint`.

This chapter shows why functions of a type exist, how they differ from plain functions, when to use which, how to write one, how a trait requires one, and what the compiler refuses. By its end you can give a type its constructors and parsers, and write generic code that calls the one of the type it was given.

The reasoning behind functions of a type is in the design note [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md#functions-of-a-type).
