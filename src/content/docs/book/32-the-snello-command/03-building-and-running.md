---
title: "32.3. Building and running"
description: "snello build, run, test, check and emit: how each compiles a program, runs it or its tests, and what it does with its exit code and an interrupt."
---
## Building

`snello build FILE` compiles a program of one file into a binary named after the file, in the current directory. `snello build DIR` compiles the program of every `.snello` file in a directory into a binary named after the directory. A binary built for Windows is named with `.exe`: `hello.exe`.

| Flag | What it does |
|---|---|
| `-debug` | builds for a debugger: unoptimized, with the runtime's checks, as [A build for the debugger](/book/30-debugging-and-profiling/02-a-build-for-the-debugger/) shows |
| `-o FILE` | writes the binary to `FILE` instead |
| `-target linux/arm64` | builds for another platform, as [Building for another platform](/book/02-getting-started/05-building-for-another-platform/) shows |

## Running

`snello run FILE|DIR [ARGS]` builds the program into a directory of its own, runs it, and removes the directory, leaving no file behind.

- It takes build's `-debug` before the program's path, and builds for the machine it runs on.
- Every word after the path is the program's, flags included: `snello run . -n 3`.
- The program reads the command's input and writes to its output.
- Its exit code is the command's: 3 for a program that exits with 3, and 2 for one that panics, after the panic's trace. A program that does not build exits with 1.

While the program runs, an interrupt or a quit from the terminal, `Ctrl-C` or `Ctrl-\`, reaches the program and ends it, and `snello run` waits for it to end. On Linux and macOS:

- A program that an interrupt ends ends `snello run` by the same interrupt. So a shell running a script of `snello run` lines stops there rather than going on to the next.
- A termination or a hangup sent to `snello run` alone is passed on to the program, which is never left running without it.

Windows has no signals. There `Ctrl-C` and `Ctrl-Break` end the program as Windows ends one, with the exit code `STATUS_CONTROL_C_EXIT`, `0xC000013A`, and `snello run` exits with that code too, as [Interrupts](/book/34-platforms/05-what-differs-on-windows/#interrupts) shows.

## Testing

| Command | What it does |
|---|---|
| `snello test DIR` | builds the tests of the package in `DIR` and runs them |
| `snello test DIR/...` | the same for every package below `DIR` |
| `snello test -json DIR` | prints the run as events, for an editor or a tool |
| `snello test -c DIR` | builds the tests into a program and does not run it; `-debug` builds it for a debugger, and `-o FILE` says where it goes |

[Running the tests](/book/16-testing/03-running-the-tests/) and [The run as events](/book/16-testing/17-the-run-as-events/) teach the first three, and [A test under the debugger](/book/30-debugging-and-profiling/04-a-test-under-the-debugger/) the last.

## Checking and emitting

`snello check FILE|DIR` prints what the checker finds, or nothing for a program that is correct. `snello emit` prints the IR module a build compiles. Both take `-target`, for the files and the module a build for that platform compiles.

`snello check DIR/...` checks every package below `DIR`, `DIR` itself included. At a module's root, this checks the whole module:

```sh
snello check ./...
```

It leaves out the directories `snello test ./...` leaves out, and a package with no file for the platform. Like `snello check DIR`, it does not read the test files. An error in a package that others import is printed once.
