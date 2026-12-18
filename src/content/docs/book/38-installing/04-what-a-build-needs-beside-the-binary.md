---
title: "38.4. What a build needs beside the binary"
description: "The clang, linker, C compiler and git a build needs beside snello, how to install them on each system, and how snello doctor checks them."
---
`snello` compiles a program to LLVM IR. The system's clang then builds the executable from it, with Snello's runtime. So a build needs:

- **clang, version 15 or later;**
- **a linker that takes clang's link-time optimization,** which a release build links with;
- **a C compiler, `cc`,** with which a debug build compiles the runtime and links; on Windows it is clang;
- **`git`,** only to fetch a module that a `require` line names by version.

| System | What installs it |
|---|---|
| macOS | `xcode-select --install`, Apple's Command Line Tools, which bring clang, `cc` and the linker |
| Debian, Ubuntu | `sudo apt install clang` |
| Fedora | `sudo dnf install clang` |
| Arch | `sudo pacman -S clang` |
| Windows | `winget install LLVM.LLVM`, then `C:\Program Files\LLVM\bin` added to your `Path` and a new window, since the installer adds it to no Path; and Visual Studio's Build Tools with the C++ workload, which hold the Windows SDK and the C runtime clang links against |

`snello doctor` checks each of these by trying it as a build does. For anything missing, it prints the one line that installs it. Every line should say `ok` before you build.

`CLANG` and `CC` name other compilers to use instead of the ones on the path. [Environment](/book/32-the-snello-command/07-environment/) lists every variable `snello` reads.
