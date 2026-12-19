---
title: "B.26. Chapter 52: Mapped files"
description: "How Snello's os.MapFile compares with Go, which maps a file through x/exp/mmap or the syscall package."
---
This page maps [Mapped files](/book/52-mapped-files/) onto Go.

| In Go | In Snello |
|---|---|
| No mapped file in the standard library; `golang.org/x/exp/mmap`, or `syscall.Mmap` on a descriptor | `os.MapFile(ref path)` gives a `MappedFile` ([Mapping a file](/book/52-mapped-files/01-mapping-a-file/)) |
| `mmap.ReaderAt` is read through `At(i)` and `ReadAt`, a copy | `Bytes()` lends the whole file as a `ref []byte`, read in place |
| `syscall.Mmap` gives a `[]byte` that outlives `Munmap` if kept | `Bytes()` is a borrow of the `MappedFile`, which the compiler holds to it; `Drop` unmaps |
| A read past the end of a file cut short is a fatal error, `unexpected fault address` | It ends the program with a message naming the file and the byte, and the trace ([A file cut short](/book/52-mapped-files/02-a-file-cut-short/)) |
