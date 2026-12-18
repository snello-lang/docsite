---
title: "36.6. Broken pipes"
description: "What a write to a pipe or connection whose reader is gone does, and the one case that ends the program by SIGPIPE."
---
A write to a pipe or a connection whose reader is gone fails with an `io.Error` of Kind `io.BrokenPipe`. The program is not ended by it, as `SIGPIPE` ends a C program.

The one exception is Unix's own rule. A write to standard output or standard error whose reader is gone ends the program by `SIGPIPE`. So `prog | head` ends `prog`, as every program in a pipeline is ended.
