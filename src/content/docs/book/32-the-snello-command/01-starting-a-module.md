---
title: "32.1. Starting a module"
description: "snello new starts a module in a new directory, with a program and its test, and snello init makes a directory that exists a module."
---
`snello new DIR` makes the directory `DIR` and starts a module in it. The directory it is made in must exist. It writes three files:

- `snello.mod`, holding the module's name and the version line. The name is the directory's, unless `-name NAME` gives another.
- `main.snello`, a program that prints a greeting.
- `main_test.snello`, the program's test.

It then prints the commands that enter the directory and build, run and test the module, with the directory quoted as a shell reads it. A directory that exists already is refused. If `new` fails to fill the directory, it removes it, so it leaves a whole module or nothing.

`snello init` makes the current directory a module, and `snello init DIR` makes another directory that exists one. It writes `snello.mod` with the module's name, the directory's unless `-name NAME` gives another, and the version line. A directory that has a `snello.mod` already is refused, with the file's path.

A directory whose name cannot be a module's is refused unless `-name` names the module. That is a name with a space, or a standard package's name such as `net`:

```sh
snello new -name netkit net
```

Both commands write the line `snello 0.1.0`, the version of the compiler that ran them: the oldest release that compiles the module.

- A compiler older than the line refuses the module and says to upgrade it.
- A module file with no line is read as written for 0.1.0, the first release, with a warning on every command that builds, checks or tests it.

[The Snello version](/book/02-getting-started/08-packages/#the-snello-version) says why.
