---
title: "47. Format arguments: fmt.Args"
description: "A function of your own can take a format and its arguments, checked where it is called, as fmt.Printf does: give it a last parameter of type fmt.Args."
---
`fmt.Printf("%s has %d items\n", name, n)` takes a format and its arguments, and the compiler checks the format against them where the call is written. A function of your own can be called the same way: give it a last parameter of type `fmt.Args`.

```snello compile_fail
# package main
#
# import "fmt"
#
struct Logger {
	verbose bool
}

func (l ref Logger) Debug(a fmt.Args) {
	if l.verbose {
		fmt.Printf(a)
	}
}

# func main() {
# 	l := Logger{verbose: true}
# 	name := "box"
# 	n := 3
l.Debug("%s has %d items\n", name, n)    // checked here, as Printf is
l.Debug("%s has %d items\n", n, name)    // the format %s takes a string, not int
# }
```

This chapter shows how such a function is called, what it can do with the `Args` it is given, how long an `Args` lives, and what it costs. The program [`examples/logging`](https://github.com/snello-lang/snello/tree/main/examples/logging) in Snello's repository is a logger with levels written this way.

The reasoning behind `fmt.Args` is in the `fmt` section of the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md#fmt).
