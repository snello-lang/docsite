---
title: "30. Debugging and profiling"
description: "The design is the section \"Debugger information\" of Lowering: from the checked program to machine code; chapter 17 shows what a panic prints, which is often…"
---
The design is the section "Debugger information" of [Lowering: from the checked program to machine code](https://github.com/snello-lang/snello/blob/main/_docs/design/07-lowering.md); chapter 17 shows what a panic prints, which is often all a bug needs. The sessions below are cut from `TestDebugger` in [`cmd/snello/debug_test.go`](https://github.com/snello-lang/snello/blob/main/cmd/snello/debug_test.go), which runs them with lldb on macOS and with gdb on Linux.

A Snello program is debugged with the debuggers C and Rust programmers use, lldb and gdb, and profiled with the profilers they use, `perf` and Instruments. The compiler writes the standard debugging information those tools read, the same that clang and gcc write, so nothing about them changes but the names they show.
