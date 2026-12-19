---
title: "52. Mapped files: os.MapFile"
description: "os.MapFile maps a file into memory and lends its bytes as a slice, read with no read loop and no copy."
---
A program that reads a large file reads it in pieces, each copied into a buffer of its own: a search index, a log, a database's file. A mapped file needs no copy. The system maps the file into the program's memory, the program reads it as a slice, and the system brings each page in as the program first reads it.

This chapter shows how to map a file and read it, what happens when another program cuts the file short, and what the package leaves out.

The reasoning behind mapped files is in the `os` section of the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md#os).
