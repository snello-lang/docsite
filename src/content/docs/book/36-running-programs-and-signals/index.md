---
title: "36. Running programs and catching signals"
description: "The design is the os/exec and os/signal packages of The standard library."
---
The design is the `os/exec` and `os/signal` packages of [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md). The packages are [`std/os/exec/`](https://github.com/snello-lang/snello/tree/main/std/os/exec) and [`std/os/signal/`](https://github.com/snello-lang/snello/tree/main/std/os/signal); the runtime's side is [`runtime/c/process.c`](https://github.com/snello-lang/snello/blob/main/runtime/c/process.c), with Windows' child in `process_windows.c`, and the poller's part in `net.c`.

A program runs another with `os/exec`, and is asked to stop, by the terminal's Ctrl-C or a `kill`, through `os/signal`. Both are built on what every other wait of a Snello program is built on: a child's end and a signal come through the runtime's poller and its channels, so a task waits on a child as it waits on a socket, no thread blocks for it, and no signal handler runs any code of the program's.
