---
title: "30.3. One command: snello debug"
description: "snello debug builds a program for the debugger, starts lldb, gdb or cdb on it with Snello's support loaded, and sets up an editor's debugger."
---
`snello debug` builds the program the same way and starts the debugger on it: lldb on macOS, gdb on Linux, `cdb` on Windows, from the path or from where Windows' SDK installs it. Anything after the program's path is passed to the program:

```sh
$ snello debug prog --verbose input.txt
```

It also loads Snello's support into the debugger, which shows values as the program writes them and adds the command `tasks`. A debugger loads no such script from a binary on its own, which is why the command does it, as Rust's `rust-lldb` and Go's Delve do.

## A debugger started by hand

With `snello build -debug` and a debugger started by hand, everything below works but the formatted values and `tasks`. The script adds those once it is loaded:

- in lldb, `command script import PATH/snello.py`;
- in gdb, `source PATH/snello.py`.

`snello debug` writes the script the first time it runs, into a directory named by its version under `debug/` in Snello's cache directory, or the directory `SNELLO_CACHE` names. [The cache](/book/32-the-snello-command/08-the-cache/) names the cache directory for each system. The script is also in Snello's repository, as [snello.py](https://github.com/snello-lang/snello/blob/main/cmd/snello/snello.py).

## An editor's debugger

An editor that starts the debugger itself, through its debug adapter, asks the command for the same setup. `snello debug -setup lldb`, or `-setup gdb`:

1. writes the script and the standard library's sources where `snello debug` keeps them;
2. prints the commands the debugger runs first, one a line, which the editor gives the adapter as its own.

That is how the VS Code extension's debugger shows values as the program writes them.
