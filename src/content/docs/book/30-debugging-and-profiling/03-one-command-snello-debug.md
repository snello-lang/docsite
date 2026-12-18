---
title: "30.3. One command: snello debug"
description: "snello debug builds the program the same way and starts the debugger on it: lldb on macOS, gdb on Linux, cdb on Windows, from the path or from where…"
---
`snello debug` builds the program the same way and starts the debugger on it: lldb on macOS, gdb on Linux, `cdb` on Windows, from the path or from where Windows' SDK installs it. Anything after the program's path is passed to the program:

```
$ snello debug prog --verbose input.txt
```

It also loads Snello's support into the debugger, which shows values as the program writes them and adds the command `tasks`. A debugger loads no such script from a binary on its own, which is why the command does it, as Rust's `rust-lldb` and Go's Delve do. With `snello build -debug` and a debugger started by hand, everything below works but the formatted values and `tasks`, which the script adds once it is loaded: `command script import PATH/snello.py` in lldb, `source PATH/snello.py` in gdb. `snello debug` writes the script, the first time it runs, into a directory named by its version under `debug/` in Snello's cache directory, which chapter 32 names for each system, or the directory `SNELLO_CACHE` names; it is also [`cmd/snello/snello.py`](https://github.com/snello-lang/snello/blob/main/cmd/snello/snello.py) in a checkout of the repository.

An editor that starts the debugger itself, through its debug adapter, asks the command for the same setup: `snello debug -setup lldb`, or `-setup gdb`, writes the script and the standard library's sources where `snello debug` keeps them and prints the commands the debugger runs first, one a line, which the editor gives the adapter as its own. That is how the VS Code extension's debugger shows values as the program writes them.
