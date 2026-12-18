---
title: "30.2. A build for the debugger"
description: "snello build -debug builds a program for a debugger."
---
`snello build -debug` builds a program for a debugger. Your own code, your packages' with your program's, is compiled with no optimization, so that every line has its instructions and every variable is kept for its whole block; the standard library is optimized, as Rust's is in a debug build, and the runtime's checks are compiled in, among them the check that finds a cycle of tasks each waiting for a lock the next holds and panics in the task that closes it (chapter 10). A release build is no use to a debugger: the optimizer writes small functions into their callers, folds what it can work out, and keeps a variable only while it needs it, so that a breakpoint at a line may find no code there at all.

```
$ snello build -debug prog
```

`-o FILE` writes the binary elsewhere than under the program's name in the current directory, which is how an editor builds one for its debugger, `snello build -debug -o /tmp/run/prog prog`; the debugging information goes beside it under its name.

On Linux the debugging information is in the binary. On Windows it is in `prog.pdb` beside `prog.exe`, the visualizers of the program's values in it. On macOS the linker leaves it in the objects it links, which the build removes, so the build gathers it first into `prog.dSYM` beside the binary, as `clang -g` does; lldb finds the bundle there and takes it when it matches the binary.
