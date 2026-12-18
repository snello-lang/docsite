---
title: "2.9. A second program"
description: "A program that prints the first ten Fibonacci numbers, to read before the basics of the language."
---
This program prints the first ten Fibonacci numbers, each beside its position:

```snello
package main

import "fmt"

func fib(n int) int {
	if n < 2 { return n }
	return fib(n-1) + fib(n-2)
}

func main() {
	for i := 0; i < 10; i += 1 {
		fmt.Println(i, fib(i))
	}
}
```

[Basics](/book/03-basics/) explains everything this program uses.
