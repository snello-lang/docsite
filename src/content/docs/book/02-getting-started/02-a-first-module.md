---
title: "2.2. A first module"
description: "Starting a program with snello new, and running and building it with snello run and snello build."
---
`snello new` starts a program in a directory of its own: the module file, a program that prints a greeting, and its test.

```text
$ snello new hello
snello new: wrote hello, a module with a program and its test:
	cd hello
	snello build .
	snello run .
	snello test .
$ cd hello
$ snello run .
Hello, Snello!
$ snello test .
ok  	hello	0.001s
```

The directory holds three files:

| File | What it is |
|---|---|
| `snello.mod` | the module file, the lines `module hello` and `snello 0.1.0`, which [Packages](/book/02-getting-started/08-packages/) explains |
| `main.snello` | the program |
| `main_test.snello` | its test, which [Testing](/book/16-testing/) teaches |

```snello
package main

import "fmt"

// greeting returns the line main prints for name.
func greeting(name ref string) string {
	return "Hello, " + name + "!"
}

func main() {
	fmt.Println(greeting("Snello"))
}
```

## Running it

`snello run` builds the program into a directory of its own, runs it, and removes it, leaving no file behind.

- The arguments after the program's path are the program's: `snello run . -n 3`.
- The program's exit code is the command's: 3 for a program that exits with 3.
- An interrupt from the terminal reaches the program and ends it. A program the interrupt ends ends `snello run` the same way, so a script that runs it stops too.
- On Windows, which has no signals, Ctrl-C ends the program as Windows ends one, and `snello run` exits with the program's code, as [What differs on Windows](/book/34-platforms/05-what-differs-on-windows/#interrupts) shows.

## Building it

`snello build` writes the binary instead, named after the directory: `./hello`.

`snello new` refuses a directory that exists. It makes the directory alone, so the directory it is made in must exist. `snello init`, in [Packages](/book/02-getting-started/08-packages/), makes a directory that exists a module.
