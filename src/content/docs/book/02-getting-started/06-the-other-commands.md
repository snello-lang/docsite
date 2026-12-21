---
title: "2.6. The other commands"
description: "snello check, emit, doc, parse and lex: checking a program without building it, reading its IR, and reading a package's documentation."
---
Besides `build` and `run`, `snello` has commands for checking a program and reading what the compiler makes of it:

| Command | What it does |
|---|---|
| `snello check FILE` | runs the parser and the checker, and prints every error with its position, or nothing when the program is correct; `snello check ./...` does so for every package of the module |
| `snello emit FILE` | prints the IR module that `snello build` compiles, for reading what the compiler made of a program |
| `snello doc` | prints a package's documentation, the comments on its declarations |
| `snello parse FILE` | prints the syntax tree, each declaration with its doc comment |
| `snello lex FILE` | prints the tokens |

`snello check` is what `snello build` runs first. It is useful on its own while you write.

`snello doc` takes what to show:

- `snello doc strings` shows the overview of a package;
- `snello doc strings.Builder` shows a name with its methods;
- `snello doc` alone shows the package in the current directory.

[Reading the documentation](/book/37-documenting-a-package/02-reading-the-documentation/) has the rest.

`snello parse` and `snello lex` exist for people working on the compiler.
