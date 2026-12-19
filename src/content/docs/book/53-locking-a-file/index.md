---
title: "53. Locking a file: File.Lock"
description: "A lock on a file lets programs that open one file take turns with it: a tool's lock file, a database that guards its directory."
---
Two programs that open one file need a way to take turns with it. A tool keeps a second copy of itself from running by locking a file of its own, and a database locks the file that guards its directory. A lock on a file is that turn: the program that holds it has the file, and the others wait or give up.

This chapter shows how a `File` takes a lock and gives it back, how readers share a lock, and what each system does with it.

The reasoning behind file locks is in the `os` section of the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md#os).
