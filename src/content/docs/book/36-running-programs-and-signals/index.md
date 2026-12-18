---
title: "36. Running programs and catching signals"
description: "How a program runs another with os/exec, talks to it and stops it, and how it answers Ctrl-C or a kill with os/signal."
---
A program runs another with `os/exec`. It is asked to stop, by the terminal's Ctrl-C or by a `kill`, through `os/signal`.

Both work like every other wait of a Snello program. A task waits on a child as it waits on a socket, and the rest of the program runs meanwhile. A signal arrives as a value on a channel, and no signal handler runs any of the program's code.

In this chapter you run a program and collect its output, talk to a child over its pipes, stop a child, and catch a signal. You also see how an interrupt cancels a program that asks for no signal, what happens on a broken pipe, what a child inherits, and the errors these packages report.

For the reasoning behind this design, see the `os/exec` and `os/signal` packages in the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md).
