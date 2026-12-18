---
title: "39.7. The commands"
description: "The commands that run the pipeline: snello build runs it whole; snello run builds and runs; snello debug builds for a debugger and starts one; snello test…"
---
The commands that run the pipeline: `snello build` runs it whole; `snello run` builds and runs; `snello debug` builds for a debugger and starts one; `snello test` generates a main that runs the package's tests and builds that (chapter 16); `snello check` stops after the checker and reports what it found; `snello emit` prints the IR module a build would compile; `snello lex` and `snello parse` print the tokens and the tree. `snello env` prints what a build reads and where each setting comes from, and `snello doctor` tries each piece of the toolchain as a build uses it. `-target SYSTEM/PROCESSOR` builds for another platform with that platform's system files (chapter 34). Chapter 32 has every command.
