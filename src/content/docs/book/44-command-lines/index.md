---
title: "44. Command lines: cli"
description: "The cli package reads a program's command line into a struct you declare: flags, operands and subcommands, with the help written from the same declaration."
---
A program's command line is a list of words, `os.Args`, with the program's name first. The `cli` package reads it into a struct you declare:

- each field is a flag, an operand or the subcommand;
- its type says what the word must be;
- its default is the struct's own;
- the help is written from the same declaration.

Nothing is registered, and nothing is read by hand.

This chapter starts with a whole program, then shows how a command line is written, what each type of field reads, what a flag that is not given takes, and how operands and subcommands are declared. It ends with the mistakes a declaration can make and what the package leaves out. By its end you can give a program the flags, operands and subcommands a user expects, and the help that describes them.

The reasoning behind the package is in the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md).
