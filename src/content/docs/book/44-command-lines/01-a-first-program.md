---
title: "44.1. A first program"
description: "serve -p 9000 -vv --log json public gives Port 9000, Verbose 2, Timeout its default of 30 seconds, Log JSON and Root \"public\"."
---
```snello ignore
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
```

`serve -p 9000 -vv --log json public` gives `Port` 9000, `Verbose` 2, `Timeout` its default of 30 seconds, `Log` `JSON` and `Root` `"public"`. `serve --help` prints:

```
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

and `serve --prot 9000` prints, on the standard error, with exit code 2:

```
serve: unknown flag --prot: did you mean --port?
Run 'serve --help' for usage.
```

`Parse` itself never prints, never exits and never panics: the help and every mistake are an `Error`, and `Exit` is what writes it and ends the program, with code 0 for the help and 2 for a mistake. A mistake is written after the program's name with the line that points to `--help`; a mistake in the struct itself (below) goes without that line, since the help would give the same error, and a command line with no program's name, an empty `os.Args`, without the name. A program that wants to say more, or to go on, matches the error's `Kind()` instead.
