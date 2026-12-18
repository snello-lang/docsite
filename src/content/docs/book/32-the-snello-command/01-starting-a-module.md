---
title: "32.1. Starting a module"
description: "snello new DIR makes the directory DIR, in one that exists, and starts a module in it: a snello.mod holding the module's name, the directory's unless -name…"
---
`snello new DIR` makes the directory `DIR`, in one that exists, and starts a module in it: a `snello.mod` holding the module's name, the directory's unless `-name NAME` gives another, and the version line, a `main.snello` that prints a greeting, and a `main_test.snello` with its test. It prints the commands that enter the directory and build, run and test the module, the directory quoted as a shell reads it. A directory that exists is refused, and one that `new` fails to fill is removed, so it leaves a module whole or nothing.

`snello init` makes the current directory a module, and `snello init DIR` another directory that exists: it writes `snello.mod` with the module's name, the directory's unless `-name NAME` gives another, and the version line, and refuses a directory that has one, with the file's path. A directory whose name is no module's, one with a space or a standard package's name, `net`, is refused unless `-name` names the module: `snello new -name netkit net`.

Both write the line `snello 0.1.0`, the version of the compiler that ran them: the oldest release that compiles the module. A compiler older than the line refuses the module and says to upgrade it, and a module file with no line is read as written for 0.1.0, the first release, with a warning on every command that builds, checks or tests it. Chapter 2 and the design say why.
