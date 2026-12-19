---
title: "55. The terminal"
description: "File.IsTerminal, TerminalSize and HasColors say whether a program writes to a person, how wide the window is, and whether it shows colours."
---
A command-line program writes for a person when its output is a terminal, and for another program when its output is a file or a pipe. It colours its output and wraps its text to the window in the first case, and writes plain lines in the second, so that a program that reads them finds no escapes.

This chapter shows how a program asks a `File` whether it is a terminal, how wide the terminal is, and whether it shows colours.

The reasoning behind these questions is in the `os` section of the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md#os).
