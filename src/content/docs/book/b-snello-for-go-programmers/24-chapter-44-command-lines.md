---
title: "B.24. Chapter 44: Command lines"
description: "How Snello's cli package compares with Go's flag package: a struct of fields, long and short flags, typed operands and subcommands."
---
This page maps [Command lines](/book/44-command-lines/) onto Go. These carry over unchanged: `os.Args`, with the program's name first, and the exit code 2 for a mistake on the command line.

| In Go | In Snello |
|---|---|
| `flag.Int("port", 8080, "usage")` returns a pointer, set by `flag.Parse()` | A field of a struct, `Port int = 8080 @cli.Help("usage")`, read by `cli.Parse<Options>(ref os.Args)` ([A first program](/book/44-command-lines/01-a-first-program/)) |
| `-port` and `--port` are one flag, so `-vx` cannot mean `-v -x` | `--port` is the long flag, and `-p` its short form, given with `@cli.Short('p')`. Short flags group: `-vx` ([How a command line is written](/book/44-command-lines/02-how-a-command-line-is-written/)) |
| Parsing stops at the first operand, so `prog file -v` leaves `-v` unread | Flags and operands mix, and `--` ends the flags |
| A bool is turned off with `-flag=false` | `--no-flag` |
| The operands are `flag.Args()`, strings to read by hand | Fields marked `@cli.Positional`, read into their types ([Operands](/book/44-command-lines/05-operands/)) |
| No subcommands; cobra or urfave/cli | An enum field marked `@cli.Subcommand`, with a variant for each subcommand ([Subcommands](/book/44-command-lines/06-subcommands/)) |
| Every flag left out is the zero value, and none can be required | A flag left out is a field left out of a literal: its default, then its zero. `@cli.Required` requires it ([A flag that is not given](/book/44-command-lines/04-a-flag-that-is-not-given/)) |
| `flag.Parse()` prints and exits on a mistake | `Parse` returns an `Error`, and `e.Exit()` prints it and exits |
| `flag.Value`, an interface with `Set` and `String` | `cli.Value`, a trait with `Parse(text) Result<Self, string>` |
| `flag.PrintDefaults()` writes the help as declared, unwrapped and plain | `e.Exit()` wraps the help to the terminal's width, at most 100 columns, and colours it where the terminal shows colours ([The help on a terminal](/book/44-command-lines/08-the-help-on-a-terminal/)) |
