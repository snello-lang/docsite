---
title: "6.1. A first borrow"
description: "length only reads the string it is given, so it borrows it: its parameter is a ref string."
---
`length` only reads the string it is given, so it borrows it: its parameter is a `ref string`. After the call, `main` still owns `greeting` and prints it. Point at a name, or move to it with the Tab key, to see who owns the string at that line.

```snello title="length.snello"
# package main
#
# import (
# 	"fmt"
# )
#
func length(text ref string) int {
#> text: text borrows the caller's string for the call. length can read it, but cannot change it, keep it or give it away; the borrow ends when length returns.
	return text.Len()
}

func main() {
	greeting := "hello"
#> greeting: greeting owns the string. main is its owner, and the string is dropped when main returns.
	n := length(greeting)
#> greeting: Lent, not given: length takes a ref string, so the call lends greeting for as long as the call lasts. main still owns it.
	fmt.Println(greeting, n)
#> greeting: Still main's: the borrow ended when length returned, so main uses greeting again.
}
```

```go compare
package main

import "fmt"

func length(text string) int {
	return len(text)
}

func main() {
	greeting := "hello"
	n := length(greeting)
	fmt.Println(greeting, n)
}
```

The Go button shows the same program in Go. There, the call copies the string's header, nothing says who owns the bytes, and the garbage collector decides when no one uses them. In Snello, the signature says that `length` only borrows the string, and `main`, its owner, drops it.

Without `ref`, the parameter takes the string itself. After the call, `main` no longer has it, and the compiler refuses the program that uses it again. Run it to see the compiler's message, then apply the fix it offers:

```snello compile_fail title="moved.snello"
# package main
#
# import (
# 	"fmt"
# )
#
func length(text string) int {
	return text.Len()
}

func main() {
	greeting := "hello"
	n := length(greeting)
	fmt.Println(greeting, n)
}
```
