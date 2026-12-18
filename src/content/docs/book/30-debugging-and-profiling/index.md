---
title: "30. Debugging and profiling"
description: "How to debug a Snello program with lldb, gdb or cdb, show its values and tasks, and profile it with perf or Instruments."
---
A Snello program is debugged with the debuggers C and Rust programmers use, lldb and gdb, and profiled with the profilers they use, `perf` and Instruments. The compiler writes the standard debugging information those tools read, the same that clang and gcc write, so nothing about them changes but the names they show.

Before you reach for a debugger, read what a panic prints, as [What a panic prints](/book/17-errors/06-what-a-panic-prints/) shows it: it is often all a bug needs.

This chapter shows which debuggers Snello supports, how to build a program or a package's tests for one, how `snello debug` sets a debugger up, and how to stop, step, print values and list tasks. It ends with profiling a release build.

The reasoning behind the debugging information is in the design note [Lowering: from the checked program to machine code](https://github.com/snello-lang/snello/blob/main/_docs/design/07-lowering.md#debugger-information).
