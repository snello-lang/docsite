---
title: "30.1. Which debuggers"
description: "Snello supports two debuggers, lldb and gdb, the debuggers of the C toolchains Snello builds with:"
---
Snello supports two debuggers, **lldb** and **gdb**, the debuggers of the C toolchains Snello builds with:

| System | Processor | Debugger `snello debug` starts | Tested |
|---|---|---|---|
| macOS | arm64 (Apple silicon) | lldb, the one Apple's developer tools ship, Xcode's or its command-line tools' | every session in this chapter |
| macOS | amd64 (Intel) | lldb, as on arm64 | not tested: the CI's macOS machines are arm64 |
| Linux | arm64 | gdb, with its Python support: Debian's and Ubuntu's `gdb` package, not `gdb-minimal` | every session in this chapter |
| Linux | amd64 | gdb, as on arm64 | as on arm64 |
| Windows | amd64, arm64 | cdb, which Windows' SDK installs with the Build Tools; WinDbg, its window, reads the same | every session in this chapter, on CI's Windows machines |

Each debugger reads the debugging information on its own, so breakpoints, stepping, the backtrace and printing variables work in any version that reads DWARF. Snello's support, the formatted values and `tasks`, is a Python script that both debuggers load, and it needs a debugger built with Python, as Apple's lldb and Debian's gdb are. lldb on Linux reads the same information and loads the same script, but `snello debug` starts gdb there and the tests do not run lldb on Linux. Delve is not supported, since it reads only Go programs. Windows' own debuggers, `cdb`, WinDbg and Visual Studio's, read CodeView from a PDB instead of DWARF, and show Snello's values by visualizers, a natvis file, which a Windows debug build writes from the program's own types and the linker puts in the PDB, so that every one of them shows the values with nothing loaded; the `tasks` command is a script of theirs, `snello.js`, which `snello debug` loads into `cdb` as `!tasks`; on Windows it lists each task's state and not yet a waiting task's frames, and the SDK's `cdb` for arm64 ships without the provider of scripts, so `!tasks` is not available there. An editor's debugger that drives lldb or gdb, such as VS Code's CodeLLDB or its C/C++ extension, shows what the debugger shows, but loads Snello's script only when told to, as below.
