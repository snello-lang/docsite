---
title: "38.4. What a build needs beside the binary"
description: "snello compiles a program to LLVM IR, and the system's clang builds the executable from it with Snello's runtime, so a build needs clang, version 15 or…"
---
`snello` compiles a program to LLVM IR, and the system's clang builds the executable from it with Snello's runtime, so a build needs clang, version 15 or later, and a linker that takes clang's link-time optimization, which a release build links with; a debug build compiles the runtime and links with a C compiler, `cc`, which is clang on Windows; and `git`, only to fetch a module a `require` line names by version.

| System | What installs it |
|---|---|
| macOS | `xcode-select --install`, Apple's Command Line Tools, which bring clang, `cc` and the linker |
| Debian, Ubuntu | `sudo apt install clang` |
| Fedora | `sudo dnf install clang` |
| Arch | `sudo pacman -S clang` |
| Windows | `winget install LLVM.LLVM`, then `C:\Program Files\LLVM\bin` added to your `Path` and a new window, since the installer adds it to no Path; and Visual Studio's Build Tools with the C++ workload, which hold the Windows SDK and the C runtime clang links against |

`snello doctor` checks each of these by trying it as a build does and prints, for anything missing, the one line that installs it; every line should say `ok` before you build. `CLANG` and `CC` name other compilers to use instead of the ones on the path, and [chapter 32](/book/32-the-snello-command/) has every variable `snello` reads.
