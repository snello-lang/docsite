---
title: "2.1. The compiler"
description: "Installing snello, the single program that holds the compiler, the runtime and the standard library, and checking what a build needs from your system."
---
The compiler is a single program, `snello`, which carries the runtime and the standard library inside it.

## Installing it

One line installs it from the latest release. When a build still needs clang, it offers to install that too:

```sh
curl -fsSL https://raw.githubusercontent.com/snello-lang/snello/main/release/install.sh | sh      # Linux and macOS
irm https://raw.githubusercontent.com/snello-lang/snello/main/release/install.ps1 | iex           # Windows, in PowerShell
```

[Installing Snello](/book/38-installing/) has every other way: by hand from a release with its verification, and from source with Go. It also says what a build needs on each system, and how to upgrade and uninstall.

## Which compiler you have

`snello version` says which compiler it is: the version, the commit it was built from, the channel a release is published on (or `devel` for a build from source), and the system it runs on.

```text
$ snello version
snello 0.1.0 (8477985) devel darwin/arm64
```

`snello help` lists every command, with a line saying what each does. `snello help build` lists the flags and arguments of one command, as `go help build` does. `-h` after a command prints the same.

## What a build needs

`snello doctor` checks what a build needs from your system, by trying each thing as a build uses it:

| Check | Why a build needs it |
|---|---|
| clang, version 15 or later | it compiles what Snello writes |
| a link with link-time optimization | a release build links with it |
| a C compiler | a debug build compiles the runtime and links with it |
| `snello` on your path | not needed by a build, but checked too |

A check that fails prints the command that fixes it on your system. The command exits 1 when a build would fail:

```text
$ snello doctor
ok    clang: Debian clang version 19.1.7 (3+b1)
ok    link-time optimization: clang links with -flto=thin
ok    C compiler: Debian clang version 19.1.7 (3+b1)
ok    snello on the path: /usr/local/bin
```

On Linux and macOS, installing clang is all a build needs. It brings a C compiler, and a linker that takes link-time optimization, with it:

| System | Command |
|---|---|
| macOS | `xcode-select --install` |
| Debian, Ubuntu | `sudo apt install clang` |
| Fedora | `sudo dnf install clang` |
| Arch | `sudo pacman -S clang` |

On Windows, a build takes two things, and clang finds them by itself:

- LLVM, `winget install LLVM.LLVM`, which brings clang and its linker;
- Visual Studio's Build Tools with the C++ workload, which hold Microsoft's SDK and C runtime.

A build that cannot start clang says the same: `clang not found: install it with sudo apt install clang, or set CLANG`. `CLANG` and `CC` name the compilers to use instead. [The snello command](/book/32-the-snello-command/) has every command in full.
