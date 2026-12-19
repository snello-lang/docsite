---
title: "B.29. Chapter 55: The terminal"
description: "How Snello's File.IsTerminal, TerminalSize and HasColors compare with Go's golang.org/x/term."
---
This page maps [The terminal](/book/55-the-terminal/) onto Go.

| In Go | In Snello |
|---|---|
| `term.IsTerminal(int(os.Stdout.Fd()))` from `golang.org/x/term` | `os.Stdout().IsTerminal()`: a method of the `File`, and no descriptor handed out ([Is it a terminal](/book/55-the-terminal/01-is-it-a-terminal/)) |
| `term.GetSize(fd)` returns the width, the height and an error | `TerminalSize()` returns `(int, int)?`, columns then rows, `None` for no size |
| No answer to whether colours show; each colour library reads `NO_COLOR` and `TERM` its own way | `HasColors()` ([Colours](/book/55-the-terminal/02-colours/)) |
