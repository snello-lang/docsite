---
title: "30.9. Profiling"
description: "How to profile a release build with perf on Linux or Instruments on macOS, and what its profile shows."
---
A profiler samples where a program spends its time. It is best run on a release build, which is the code that ships.

On Linux, `perf` walks the stacks by their frame pointers, which every Snello function that calls another keeps:

```sh
$ snello build prog
$ perf record --call-graph fp ./prog
$ perf report
```

On macOS, Instruments' Time Profiler does the same, from Xcode or from the command line:

```sh
$ xcrun xctrace record --template 'Time Profiler' --launch -- ./prog
```

The command line needs Xcode itself, not only its command-line tools. No profiler is described for Windows yet.

A release build's profile:

- names functions by their symbols, as the debugger does;
- shows no lines, since a release build keeps no line information for a profiler, as Rust's release builds keep none unless asked;
- counts the time of a small function as its caller's, since the optimizer writes small functions into their callers.

A profile of a debug build shows every function and line, but of unoptimized code, whose time is not the release build's.
