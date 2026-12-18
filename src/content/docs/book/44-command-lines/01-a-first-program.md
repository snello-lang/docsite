---
title: "44.1. A first program"
description: "A first cli program: a struct of flags and an operand, cli.Parse to read the command line, and the help and the mistakes it writes."
---
This program serves the files of a directory. Its command line is declared as the struct `Options`:

```snello no_run title="serve.snello"
# package main
#
import (
	"cli"
	"os"
	"time"
)

enum Format {
	Text
	JSON
}

struct Options @cli.Help("Serve the files of a directory over HTTP.") {
	Port    int           = 8080             @cli.Short('p') @cli.Help("the port to listen on")
	Verbose int                              @cli.Short('v') @cli.Count @cli.Help("print more; again for more still")
	Timeout time.Duration = 30 * time.Second @cli.Help("how long a request may take")
	Log     Format                           @cli.Help("how each request is written")
	Root    string                           @cli.Positional @cli.Required @cli.Help("the directory to serve")
}

func main() {
	options := match cli.Parse<Options>(ref os.Args) {
		Ok(o) => o,
		Err(e) => {
			e.Exit()
			return
		},
	}

	serve(options)
}
#
# func serve(options Options) {
# 	_ = options
# }
```

`serve -p 9000 -vv --log json public` gives:

| Field | Value |
|---|---|
| `Port` | 9000 |
| `Verbose` | 2 |
| `Timeout` | its default, 30 seconds |
| `Log` | `JSON` |
| `Root` | `"public"` |

`serve --help` prints:

```text
Serve the files of a directory over HTTP.

Usage: serve [OPTIONS] <ROOT>

Arguments:
  <ROOT>                   the directory to serve

Options:
  -p, --port <PORT>        the port to listen on [default: 8080]
  -v, --verbose...         print more; again for more still
      --timeout <TIMEOUT>  how long a request may take [default: 30s]
      --log <LOG>          how each request is written [default: text] [possible values: text, json]
  -h, --help               print this help
```

`serve --prot 9000` prints this on the standard error, with exit code 2:

```text
serve: unknown flag --prot: did you mean --port?
Run 'serve --help' for usage.
```

## Parse and Exit

`Parse` itself never prints, never exits and never panics. The help and every mistake are an `Error`. `Exit` is what writes it and ends the program:

| Error | `Exit` writes | Exit code |
|---|---|---|
| the help | the help, on the standard output | 0 |
| a mistake on the command line | the program's name, the mistake, and the line that points to `--help`, on the standard error | 2 |
| a mistake in the struct itself ([Mistakes in the declaration](/book/44-command-lines/07-mistakes-in-the-declaration/)) | the same, without the line that points to `--help`, since the help would give the same error | 2 |

A command line with no program's name, an empty `os.Args`, is written without the name.

A program that wants to say more, or to go on, matches the error's `Kind()` instead of calling `Exit`.
