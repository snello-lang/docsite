---
title: "30.1. Which debuggers"
description: "The debuggers Snello supports on each system, lldb, gdb and cdb, what each needs, and what an editor's debugger shows."
---
Snello supports the debuggers of the C toolchains it builds with: **lldb** and **gdb**, and on Windows **cdb**.

| System | Processor | Debugger `snello debug` starts |
|---|---|---|
| macOS | arm64 (Apple silicon) | lldb, the one Apple's developer tools ship, Xcode's or its command-line tools' |
| macOS | amd64 (Intel) | lldb, as on arm64 |
| Linux | arm64 | gdb, with its Python support: Debian's and Ubuntu's `gdb` package, not `gdb-minimal` |
| Linux | amd64 | gdb, as on arm64 |
| Windows | amd64, arm64 | cdb, which Windows' SDK installs with the Build Tools; WinDbg, its window, reads the same |

Every session in this chapter is tested on each of these platforms but macOS on amd64, where none is.

## lldb and gdb

Each debugger reads the debugging information on its own. So breakpoints, stepping, the backtrace and printing variables work in any version that reads DWARF.

Snello's support, the formatted values and `tasks`, is a Python script that both debuggers load. It needs a debugger built with Python, as Apple's lldb and Debian's gdb are.

lldb on Linux reads the same information and loads the same script. But `snello debug` starts gdb there, and lldb on Linux is not tested.

Delve is not supported, since it reads only Go programs.

## Windows

Windows' own debuggers, `cdb`, WinDbg and Visual Studio's, read CodeView from a PDB instead of DWARF. They show Snello's values by visualizers, a natvis file. A Windows debug build writes that file from the program's own types, and the linker puts it in the PDB, so every one of these debuggers shows the values with nothing loaded.

The `tasks` command is a script of theirs, `snello.js`, which `snello debug` loads into `cdb` as `!tasks`. On Windows:

- `!tasks` lists each task's state, but not yet a waiting task's frames;
- the SDK's `cdb` for arm64 ships without the provider of scripts, so `!tasks` is not available there.

## An editor's debugger

An editor's debugger that drives lldb or gdb, such as VS Code's CodeLLDB or its C/C++ extension, shows what the debugger shows. It loads Snello's script only when told to, as [One command: snello debug](/book/30-debugging-and-profiling/03-one-command-snello-debug/) shows.
