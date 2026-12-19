---
title: "44.8. The help on a terminal"
description: "Exit wraps the help and the messages to the terminal's width, at most 100 columns, and colours them where the terminal shows colours."
---
`Exit` writes the help and the messages for whoever reads them. On a terminal it wraps them to the window's width, at most 100 columns, and colours them when the terminal shows colours. Anywhere else, a file or a pipe, it writes them plain, wrapped at 100 columns. `Error()` and `Usage` give the plain form:

```snello
# package main
#
import (
	"cli"
	"fmt"
)

struct Options @cli.Help("Look through every file under a directory for the lines that match a pattern, and print each with its file and line number.") {
	Depth int @cli.Help("how many directories down to look, counting the one given as the first; zero looks in that one alone")
}

func main() {
	fmt.Printf("%s", cli.Usage<Options>("find"))
}
```

```text
Look through every file under a directory for the lines that match a pattern, and print each with
its file and line number.

Usage: find [OPTIONS]

Options:
      --depth <DEPTH>  how many directories down to look, counting the one given as the first; zero
                       looks in that one alone
  -h, --help           print this help
```

- **A line's text wraps under itself,** beside its flag. When the flags take more than four tenths of the width and a text does not fit beside them, the text goes on the lines below its flag, indented by ten.
- **On a terminal that shows colours,** as [`File.HasColors`](/book/55-the-terminal/02-colours/) says, the headings are bold, and the program's name before a mistake is red. A mistake keeps its form, `find: unknown flag --dpth: did you mean --depth?`, so that a message piped to a file reads the same with no escapes in it.
