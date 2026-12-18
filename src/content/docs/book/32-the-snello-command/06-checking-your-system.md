---
title: "32.6. Checking your system"
description: "What a build needs on your machine, how snello doctor checks it, and the command that installs it on each system."
---
A build needs three things on your machine:

- **clang**, version 15 or later, which compiles the IR Snello writes;
- **a link with link-time optimization**, which a release build links with;
- **a C compiler**, which a debug build compiles the runtime and links with.

`snello doctor` checks each one by trying it as a build uses it. It prints a line for each, with the fix under one that failed, and exits with 1 when a build would fail. On a Linux machine without clang, it prints something like this:

```text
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

## Installing what a build needs

On Linux and macOS, installing clang is all a build needs: it brings a C compiler and a linker that takes link-time optimization with it, on each system the fix names. Windows also takes Visual Studio's Build Tools beside LLVM, since clang links against the SDK and the C runtime they install.

| System | The command |
|---|---|
| macOS | `xcode-select --install` |
| Debian, Ubuntu | `sudo apt install clang` |
| Fedora | `sudo dnf install clang` |
| Arch | `sudo pacman -S clang` |
| Windows | `winget install LLVM.LLVM`, then add `C:\Program Files\LLVM\bin` to your `Path` and open a new window, since the installer adds it to no `Path`; and Visual Studio's Build Tools with the C++ workload |

## git

The doctor checks `git` too. A build needs it only to fetch a module required by version, as [Dependencies](/book/35-dependencies/) shows, so a missing `git` is a note and does not fail the doctor. Its fix points to git's own downloads page:

```text
note  git: git not found
      install it with the command git's page names for your system, https://git-scm.com/downloads; a build needs it only to fetch a module a require line names by version
```

## On Windows

On Windows the C compiler is clang as well, and the doctor checks the Build Tools after clang. It builds a C program that uses the C library, its header and one of its functions, as a build compiles against the SDK's headers and links against the C runtime. A failure prints what clang said, such as a header or a library not found, with the Build Tools as its fix.

A machine whose builds read the SDK and the C runtime from a sysroot, named by `SNELLO_SYSROOT_windows_amd64` or `SNELLO_SYSROOT_windows_arm64`, needs no Build Tools, and the check says so; [Environment](/book/32-the-snello-command/07-environment/) has the variables. The link-time optimization check links with LLVM's `lld-link`, the linker a Windows build uses.

## When a build cannot find a compiler

A build, a run or a test that cannot use a compiler says the doctor's line in place of the system's error:

```text
clang not found: install it with xcode-select --install, or set CLANG
```

A compiler that is found but does not run is reported in its own words. On a Mac with no developer tools, `/usr/bin/clang` is there and only asks for them: `clang cannot run (xcode-select: note: No developer tools were found …)`.

The doctor's last check, whether running `snello` by name runs this one, fails no build and only notes it.
