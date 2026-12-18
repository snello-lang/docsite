---
title: "B.18. Chapter 30: Debugging and profiling"
description: "Chapter 30: Debugging and profiling, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| `dlv debug` | `snello debug`, which starts lldb on macOS or gdb on Linux with Snello's formatters and `tasks` loaded, and cdb on Windows with the values shown by the PDB's visualizers and `!tasks` loaded, which cdb for arm64 cannot run |
| `go version` prints `go version go1.27.4 darwin/arm64`, and `go1.28-devel_…` with the commit and its date for a build from a Git checkout of the development tree; `go help` and `go help build` | `snello version` prints `snello 0.1.0 (8477985) stable darwin/arm64`, the commit when the build recorded one, and `devel` in the channel's place for a build from source; `snello help` and `snello help build`, read from the table the command line is parsed with |
| `go build -gcflags=all="-N -l"` for a build a debugger can follow | `snello build -debug`: your code unoptimized, and the standard library optimized |
| `goroutines` and `goroutine N bt` in Delve, `info goroutines` in gdb | `tasks`, every task with its state and a waiting task's stack |
| `b main.sum` | `breakpoint set -n sum` in lldb, `break sum` in gdb, or a breakpoint at the line, `main.snello:19` |
| the DWARF in every binary, which `-ldflags=-w` strips | the debugging information in a debug build alone, in the binary on Linux, in `prog.dSYM` on macOS and in `prog.pdb` on Windows; a release build keeps symbols for a profiler and no lines |
| `pprof` | the system's profilers, `perf` and Instruments, on a release build, which keeps its frame pointers |
