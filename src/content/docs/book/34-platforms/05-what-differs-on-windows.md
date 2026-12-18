---
title: "34.5. What differs on Windows"
description: "Where a program sees Windows differently from Linux and macOS: paths, permissions, the console, interrupts, the environment and the debugger."
---
A program does not ask which system it runs on to do the ordinary things: the standard library does them the way the system expects. These are the places where a program sees Windows.

## The binary

A program's binary is `NAME.exe`. `snello run` and `snello test` build and run it under that name.

## Paths

- Windows separates a path's elements with `\`, and takes `/` as well.
- A path may begin with a volume: a drive, `C:`, a share, `\\server\share`, or a device path, `\\?\C:`.
- `path/filepath` follows the system: `filepath.Separator` is `\`, `Clean` and `Join` write `\`, and both separators split a path. `filepath.VolumeName` gives the volume, which `Dir` and `Clean` keep in front.
- `os` reads paths the same way, and what it gives back, such as `os.Getwd()` and `os.TempDir()`, is written with `\`.
- `path`, for the paths of URLs, keeps `/` on every system.
- A path of up to 32,767 UTF-16 units, about that many characters, works whether or not the machine enables long paths.

[The path packages](/book/14-standard-library/05-path/) has both packages.

## Permissions

Windows keeps no permission bits and has no umask. A file made without the owner's write bit, `0o444`, is read-only; the other bits given are not kept. Read back, a file's mode is one of four:

| File | Mode |
|---|---|
| a file | `0666` |
| a read-only file | `0444` |
| a directory | `0777` |
| a read-only directory | `0555` |

So `fi.Mode()` prints `-rw-rw-rw-` for an ordinary file.

## Temporary files

`os.TempDir()` is the directory Windows names for them, from `TMP`, `TEMP` or the user's profile. On Linux and macOS it is `TMPDIR`, or `/tmp`.

## The console

- On a console, the standard streams are read and written as the console's own text, so accents and other characters show as the program wrote them, whatever the console's code page. The program leaves the code page as it found it.
- A line typed at the console that starts with Ctrl-Z ends the input, as Ctrl-D does on a terminal elsewhere.
- Redirected to a file or a pipe, the streams carry the program's bytes unchanged.

## Interrupts

Windows has no signals. Snello delivers its events as the signals Linux and macOS send, so a program handles both the same way, as [Catching a signal](/book/36-running-programs-and-signals/04-catching-a-signal/) shows:

| On Windows | Is delivered as |
|---|---|
| Ctrl-C, Ctrl-Break | `signal.Interrupt` |
| closing the console, logging off, shutting down | `signal.Terminate` |

- A program that catches neither is cancelled by them, as a deadline cancels it, and ends with the exit code `STATUS_CONTROL_C_EXIT`, `0xC000013A`, as Windows ends any program Ctrl-C ends.
- A console read that Ctrl-C interrupts fails as a cancelled read does if the program was cancelled, and is made again if not. It is never taken for the end of the input.
- A child's `Terminate` is its `Kill`, since there is no signal to send, and its `Status` never names a signal.
- `snello run` exits with the program's exit code.

## The environment

A variable's name is matched without regard to case, as Windows matches it: `Path` and `PATH` are one variable.

## Processors

`os.Cores()` counts the processors the process may run on: those in its affinity mask, which a job object or `start /affinity` may narrow, within its processor group of at most 64.

## Binding C

`link m` and `link c` in `snello.mod` link nothing more on Windows, where the C runtime holds the C library and its mathematics together, so a module that names them builds on every system. A package's C for Windows, `shim_windows.c`, is compiled by clang against Microsoft's headers. [Binding C](/book/15-binding-c/) has the rest.

## Tasks' stacks

A task whose stack the compiler cannot bound runs on a large stack of 256 KB. Windows sets aside all of it against the system's commit limit, where Linux and macOS set aside only what is used: a hundred thousand such tasks at once ask for some 25 GB. A spawn past the commit limit stops the program with `cannot reserve a task's stack: the system's commit limit is reached`.

## The debugger

The debugger is `cdb`, Windows' own. It reads a debug build's `prog.pdb`, which shows the program's values as the program writes them, and `snello debug` loads Snello's commands into it, `!tasks` among them. WinDbg and Visual Studio read the same PDB. [Debugging and profiling](/book/30-debugging-and-profiling/) has the commands.

## Errors

A failure reads the same as on Linux and macOS: `io.NotExist`, and a message such as `open C:\x\notes.txt: no such file or directory`.
