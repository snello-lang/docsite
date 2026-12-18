---
title: "36.6. Broken pipes"
description: "A write to a pipe or a connection whose reader is gone fails with an io.Error of Kind io.BrokenPipe; the program is not ended by it, as SIGPIPE ends a C…"
---
A write to a pipe or a connection whose reader is gone fails with an `io.Error` of Kind `io.BrokenPipe`; the program is not ended by it, as `SIGPIPE` ends a C program. The one exception is Unix's own rule: a write to standard output or standard error whose reader is gone ends the program by `SIGPIPE`, so that `prog | head` ends `prog` as every program in a pipeline is ended.
