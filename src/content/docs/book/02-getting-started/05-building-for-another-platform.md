---
title: "2.5. Building for another platform"
description: "Building a program for another system or processor with -target, and what each pair of systems needs to do it."
---
`snello build -target linux/arm64 FILE` builds the program for Linux on an arm64 processor, whatever machine runs the compiler.

## The targets

The targets are `darwin/amd64`, `darwin/arm64`, `linux/amd64`, `linux/arm64`, `windows/amd64` and `windows/arm64`: a system and a processor, as Go names them. Without the flag, the target is the machine you are on.

The binary is the target's: copy it there and run it.

- A program for `amd64` needs a processor of the level called x86-64-v2. Every Intel processor since 2008 has it, every AMD one since 2011, and Windows 11 requires it.
- A program for `arm64` runs on any arm64 processor.

[Processors](/book/49-simd/08-processors/) says why.

## Checking for another target

`snello check -target linux/amd64 DIR` checks the files a build for that target would compile. So a mistake in a file for another system is found where you are: a `poll_linux.snello`, of [Packages](/book/02-getting-started/08-packages/), checked on a Mac.

## What a build for another platform needs

A build for another platform needs three things the compiler does not carry:

- a C compiler that builds for the target;
- the target's system files, its C library above all;
- a linker that writes the target's binaries.

What to install depends on where you build and for what:

| From | For | What it takes |
|---|---|---|
| Linux | Linux, the other processor | clang, lld, and the other processor's C library and compiler support library |
| macOS | Linux | lld, and a Linux sysroot |
| macOS | macOS, the other processor | nothing more |
| Linux | macOS | refused |
| Windows | Windows, the other processor | the Build Tools' libraries for that processor |
| macOS or Linux | Windows | clang, lld, and Microsoft's SDK and C runtime |

### Linux, for the other processor

Debian and Ubuntu package all three. On Debian 13, for amd64 from an arm64 machine:

```sh
sudo apt install clang lld libc6-dev-amd64-cross libgcc-14-dev-amd64-cross
```

For the other way, write `arm64` in the names. Write the release's gcc version in `libgcc-N-dev`. Clang finds the files where the packages put them, and nothing more is set.

`qemu-user` runs the other processor's programs, so you can try the program before you copy it:

```sh
qemu-x86_64 -L /usr/x86_64-linux-gnu ./hello
```

### macOS, for Linux

This takes LLVM's linker, `brew install lld`, and the Linux system's files in a directory of their own, a sysroot. A sysroot is a Linux system's `/usr/include` and its libraries.

The target's variable names the sysroot: `SNELLO_SYSROOT_linux_amd64` for `-target linux/amd64`. [Environment](/book/32-the-snello-command/07-environment/) lists them.

[`build/sysroot.sh`](https://github.com/snello-lang/snello/blob/main/build/sysroot.sh) in Snello's repository writes one from Debian's image with Docker, `build/sysroot.sh linux/amd64 DIR`. The program then runs on Debian, or on any Linux with that C library or a later one.

### macOS, for the other processor

Nothing more: the SDK the compiler already has builds for both. An Apple Mac runs an Intel program under Rosetta. A program built for macOS, for either processor and on any macOS, runs on macOS 14.4 and every later version.

### macOS from Linux

This is refused: Apple's SDK and linker run on macOS alone.

### Windows, for the other processor

This takes the Build Tools' libraries for that processor, their ARM64 or x64 component, which the installer adds on request.

A program built for Windows, from any system, is named with `.exe`: `hello.exe`. It carries Microsoft's C runtime inside it, so it needs nothing installed beside it. Windows 10 is the oldest version it is built for, as [The oldest version of each system](/book/34-platforms/02-the-oldest-version-of-each-system/) shows.

### Windows from macOS or Linux

This takes clang and LLVM's linker, `brew install lld` or `sudo apt install lld`, which bring `lld-link`. It also takes Microsoft's SDK and C runtime, in the directory the target's variable names:

| Target | Variable |
|---|---|
| `windows/amd64` | `SNELLO_SYSROOT_windows_amd64` |
| `windows/arm64` | `SNELLO_SYSROOT_windows_arm64` |

The directory is laid out as the `xwin` tool writes it. This command writes both processors' files into one directory, which both variables may name:

```sh
xwin --accept-license --arch x86_64,aarch64 splat --output DIR
```

A directory without the target processor's libraries is refused, with the `xwin` command that writes them.

Microsoft's licence lets you download them for your own use, and not pass them on, so the compiler cannot carry them.

## When something is missing

What is missing is named before anything is compiled, with what to do:

```text
$ snello build -target linux/amd64 hello.snello
llvm: building for linux/amd64 on darwin/arm64 takes a Linux system's headers and libraries: set SNELLO_SYSROOT_linux_amd64 to a directory holding them, a sysroot
```
