---
title: "32.6. Checking your system"
description: "A build needs clang, version 15 or later, which compiles the IR Snello writes; a link with link-time optimization, which a release build links with; and a C…"
---
A build needs clang, version 15 or later, which compiles the IR Snello writes; a link with link-time optimization, which a release build links with; and a C compiler, which a debug build compiles the runtime and links with. `snello doctor` checks each, by trying it as a build uses it, and prints a line for each, with the fix under one that failed; it exits 1 when a build would fail:

```
$ snello doctor
fail  clang: clang not found
      install it with sudo apt install clang, or set CLANG
fail  link-time optimization: not tried without clang
      install clang first
fail  C compiler: cc not found
      install it with sudo apt install clang, or set CC
ok    git: git version 2.47.3
ok    snello on the path: /usr/local/bin
```

Installing clang is all a build needs on Linux and macOS; it brings a C compiler and a linker that takes link-time optimization with it, on each system the fix names. Windows takes Visual Studio's Build Tools beside LLVM, since clang links against the SDK and the C runtime they install:

| System | The command |
|---|---|
| macOS | `xcode-select --install` |
| Debian, Ubuntu | `sudo apt install clang` |
| Fedora | `sudo dnf install clang` |
| Arch | `sudo pacman -S clang` |
| Windows | `winget install LLVM.LLVM`, then `C:\Program Files\LLVM\bin` added to your `Path` and a new window, since the installer adds it to no Path; and Visual Studio's Build Tools with the C++ workload |

The doctor checks `git` too, which a build needs only to fetch a module required by version (chapter 35), so a missing `git` does not fail the doctor; it names the command that installs it: `xcode-select --install` on macOS, which brings it with clang, `sudo apt install git` on Debian and Ubuntu, `sudo dnf install git` on Fedora, `sudo pacman -S git` on Arch, and `winget install Git.Git` on Windows.

On Windows the C compiler is clang as well, and the doctor checks the Build Tools after clang: it builds a program of C that uses the C library, its header and a function of it, as a build compiles against the SDK's headers and links against the C runtime, and a failure prints what clang said, a header or a library not found, with the Build Tools as its fix. A machine whose builds read the SDK and the C runtime from a sysroot, `SNELLO_SYSROOT_windows_amd64` or `_arm64` (Environment, below), needs no Build Tools, and the check says so. The link-time optimization check links with LLVM's `lld-link`, the linker a Windows build uses.

A build, a run or a test that cannot use a compiler says the same line in place of the system's error, `clang not found: install it with xcode-select --install, or set CLANG`. A compiler that is found and does not run is said in its own words: on a Mac with no developer tools, `/usr/bin/clang` is there and only asks for them, `clang cannot run (xcode-select: note: No developer tools were found …)`. The last check, whether running `snello` by name runs this one, fails no build and only notes it.
