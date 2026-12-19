---
title: "55.2. Colours"
description: "HasColors says whether text written to a File may carry the escapes that colour it: a terminal, NO_COLOR unset, TERM not dumb."
---
`HasColors` says whether text written to a `File` may carry the escapes that colour it:

```snello
# package main
#
import (
	"fmt"
	"os"
)

func main() {
	bold := if os.Stdout().HasColors() { "\x1b[1m" } else { "" }
	plain := if bold != "" { "\x1b[0m" } else { "" }
	fmt.Println(bold + "Done" + plain)
}
```

```text
Done
```

It is `true` when all of these hold:

- the `File` is a terminal;
- the variable `NO_COLOR` is unset or empty, as [no-color.org](https://no-color.org) asks of every program;
- the variable `TERM` is not `dumb`;
- on Windows, the console's mode already has it show escapes. The library never changes a console's mode to make it so.

A program that writes to a file, a pipe or a terminal under `NO_COLOR` writes plain text.
