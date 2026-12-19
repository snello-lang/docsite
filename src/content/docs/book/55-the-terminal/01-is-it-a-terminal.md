---
title: "55.1. Is it a terminal"
description: "IsTerminal says whether a File is a terminal, and TerminalSize gives its columns and rows, or None."
---
`IsTerminal` says whether a `File` is a terminal, and `TerminalSize` gives its columns and rows. Each is asked of the `File` the program writes to:

```snello
# package main
#
import (
	"fmt"
	"os"
)

func main() {
	out := os.Stdout()
	fmt.Println(out.IsTerminal())
	match out.TerminalSize() {
		Some((columns, rows)) => fmt.Println(columns, "columns,", rows, "rows"),
		None => fmt.Println("no size"),
	}
}
```

The site runs this program with its output in a pipe, which is no terminal:

```text
false
no size
```

In a terminal window of 120 columns and 40 rows, it prints `true` and `120 columns, 40 rows`.

- **`IsTerminal`** is `true` for a console, a terminal window or a pseudo-terminal, and on Windows for the terminal of MSYS2 and Cygwin as well, which is a pipe its name marks. A file on a disk, a pipe and a socket are no terminal.
- **`TerminalSize`** is `None` for a file that is no terminal, and for a terminal that does not know its size, such as a serial line. The size is asked of the system at each call, so a program that wraps its text asks again after the window is resized.
