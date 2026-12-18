---
title: "30.2. A build for the debugger"
description: "snello build -debug builds a program for a debugger: your code unoptimized, the runtime's checks in, and the debugging information beside it."
---
`snello build -debug` builds a program for a debugger:

- Your own code, your packages' with your program's, is compiled with no optimization. Every line has its instructions, and every variable is kept for its whole block.
- The standard library is optimized, as Rust's is in a debug build.
- The runtime's checks are compiled in. Among them is the check that finds a cycle of tasks each waiting for a lock the next holds, and panics in the task that closes it ([Sharing state: sync](/book/10-concurrency/06-sharing-state-sync/)).

A release build is no use to a debugger. The optimizer writes small functions into their callers, folds what it can work out, and keeps a variable only while it needs it, so a breakpoint at a line may find no code there at all.

```sh
$ snello build -debug prog
```

`-o FILE` writes the binary somewhere other than under the program's name in the current directory. That is how an editor builds one for its debugger, `snello build -debug -o /tmp/run/prog prog`. The debugging information goes beside it, under its name.

Where the debugging information is depends on the system:

| System | The debugging information |
|---|---|
| Linux | in the binary |
| Windows | in `prog.pdb` beside `prog.exe`, with the visualizers of the program's values |
| macOS | in `prog.dSYM` beside the binary, as `clang -g` does |

On macOS, the linker leaves the information in the objects it links, which the build removes, so the build gathers it first into `prog.dSYM`. lldb finds the bundle there and takes it when it matches the binary.
