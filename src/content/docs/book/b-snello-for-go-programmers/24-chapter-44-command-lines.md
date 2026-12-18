---
title: "B.24. Chapter 44: Command lines"
description: "Unchanged: os.Args, the program's name first; the exit code 2 for a mistake on the command line."
---
Unchanged: `os.Args`, the program's name first; the exit code 2 for a mistake on the command line.

| In Go | In Snello |
|---|---|
| `flag.Int("port", 8080, "usage")` returns a pointer, set by `flag.Parse()` | a field of a struct, `Port int = 8080 @cli.Help("usage")`, read by `cli.Parse<Options>(ref os.Args)` |
| `-port` and `--port` are one flag, so `-vx` cannot mean `-v -x` | `--port` is the long flag and `-p` its short form, given with `@cli.Short('p')`; short flags group, `-vx` |
| parsing stops at the first operand, so `prog file -v` leaves `-v` unread | flags and operands mix; `--` ends the flags |
| a bool is turned off with `-flag=false` | `--no-flag` |
| the operands are `flag.Args()`, strings to read by hand | fields marked `@cli.Positional`, read into their types |
| no subcommands; cobra or urfave/cli | an enum field marked `@cli.Subcommand`, a variant for each subcommand |
| every flag left out is the zero value; none can be required | a flag left out is a field left out of a literal: its default, then its zero; `@cli.Required` requires it |
| `flag.Parse()` prints and exits on a mistake | `Parse` returns an `Error`; `e.Exit()` prints it and exits |
| `flag.Value`, an interface with `Set` and `String` | `cli.Value`, a trait with `Parse(text) Result<Self, string>` |
