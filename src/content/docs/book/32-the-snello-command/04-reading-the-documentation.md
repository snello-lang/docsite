---
title: "32.4. Reading the documentation"
description: "snello doc prints a package's documentation, the comments on its declarations, in a terminal or as pages in a browser."
---
`snello doc` prints the documentation of a package: the comments on its declarations.

| Command | What it prints |
|---|---|
| `snello doc strings` | the overview of a standard package |
| `snello doc strings.Builder` | a name, with its methods |
| `snello doc ./geo`, or `snello doc` alone | a package of your program's own |
| `snello doc -all strings` | every name, with its comment |
| `snello doc -u strings` | the unexported names too |
| `snello doc -http` | serves the pages to a browser at `http://localhost:6060/` |

[Documenting a package](/book/37-documenting-a-package/) shows how to write the comments, and every form of the command.
