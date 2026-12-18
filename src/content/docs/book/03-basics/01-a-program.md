---
title: "3.1. A program"
description: "How a Snello file is laid out: the package clause, imports, declarations, main, exported names, comments and where lines end."
---
Here is a small program that counts the distinct words of a file:

```snello no_run
package wordfreq

import (
	"fmt"
	"os"
)

struct Count {
	word string
	n    int
}

func main() {
	text := os.ReadToString("input.txt").Expect("read input")
	counts := map[string]int{}
	for _, w := range text.Fields() {
		counts[w.ToLower()] += 1
	}
	fmt.Println(len(counts))
}
```

## The parts of a file

A file starts with `package`, then its imports, then declarations in any order.

- Imports are grouped in parentheses, one per line or separated by `;`.
- Every imported package is referred to by its name: `fmt.Println`, `os.Exit`. [The packages](/book/14-standard-library/02-the-packages/) lists them.

## main

A program starts at `func main()`, in the package that declares it, whatever the package's name. `main` takes no parameters and gives no result, since the program calls it with none: `func main must have no type parameters, no parameters and no results`. It reads the program's arguments from `os.Args`.

## Names, comments and lines

- Names that start with a capital letter are exported from their package. The others are private to it.
- Comments run from `//` to the end of the line.
- A statement ends at the end of its line.
- A line ends after a name, a literal, a closing bracket, `?` or `>`. So a comparison or a shift keeps its right operand on the same line as the operator.
- Braces open on the line of the `func`, `if` or `for` they belong to.
