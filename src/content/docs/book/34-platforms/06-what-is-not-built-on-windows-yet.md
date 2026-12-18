---
title: "34.6. What is not built on Windows yet"
description: "Two parts of the tools that Windows does not have yet: a profiler, and the frames of a waiting task in cdb."
---
Two parts of the tools do not work on Windows yet:

- **A profiler.** No profiler is described for Windows. [Profiling](/book/30-debugging-and-profiling/09-profiling/) covers `perf` on Linux and Instruments on macOS.
- **A waiting task's frames.** In `cdb`, `!tasks` lists each task's state, but not yet the frames of a task that is waiting. On arm64, the SDK's `cdb` cannot run scripts, so `!tasks` is not available there. [Tasks](/book/30-debugging-and-profiling/07-tasks/) shows `!tasks` where it works.
