---
title: "44. Command lines: cli"
description: "A program's command line is a list of words, os.Args, the program's name first."
---
A program's command line is a list of words, `os.Args`, the program's name first. `cli` reads it into a struct you declare: each field is a flag, an operand or the subcommand, its type says what the word must be, its default is the struct's own, and the help is written from the same declaration. Nothing is registered, and nothing is read by hand.
