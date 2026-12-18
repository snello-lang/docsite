---
title: "21. Constants"
description: "Constants in Snello: values the compiler computes and writes into the program, declared with const, and the array lengths built from them."
---
A constant is a value the compiler computes and writes into the program. You declare it with `const`, at the top level of a file or inside a function. An array's length is a constant too:

```snello
# package main
#
# import "fmt"
#
const KB = 1 << 10
const MB = KB * KB
const Limit u8 = 3 * 80
const Greeting = "hello, " + Name
const Name = "snello"

var buffer [4 * KB]byte
#
# func main() {
# 	fmt.Println(KB, MB, Limit, Greeting, len(buffer))
# }
```

This chapter shows what a constant may be made of, which type it takes, how the compiler computes it and what it refuses, the order constants may be declared in, and how a constant sizes an array. By its end you can give each fixed value of a program a name, and let the compiler check it before the program runs.

The reasoning behind constants is in the design note [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md#constants).
