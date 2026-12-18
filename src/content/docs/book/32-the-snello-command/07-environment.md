---
title: "32.7. Environment"
description: "The environment variables snello reads, and snello env, which prints what a build in the current directory reads and where each value came from."
---
These are the variables `snello` reads. None is needed on a machine with clang installed, and on Windows with Visual Studio's Build Tools too.

| Variable | What it names | Without it |
|---|---|---|
| `CLANG` | The clang a build compiles the module with, and a release build's runtime and link | `clang` on the path |
| `CC` | The C compiler a debug build compiles the runtime and links with | `cc` on the path; `clang` on Windows, which has no `cc` |
| `SNELLO_CACHE` | The directory the compiled runtime, the standard packages, each compiled and checked once, and the link's optimized code are kept in, or `off` to keep none | the user's cache directory: `~/Library/Caches/snello` on macOS, `$XDG_CACHE_HOME/snello` or `~/.cache/snello` on Linux, `%LocalAppData%\snello` on Windows |
| `SNELLO_MODCACHE` | The directory the modules required by version are fetched into, as [Working offline, and in CI](/book/35-dependencies/08-working-offline-and-in-ci/) says | `snello-modules` in the user's cache directory, apart from the runtime's cache |
| `SNELLO_SYSROOT_<system>_<processor>` | A target's system files, a sysroot, for a build for it, as [Building for another platform](/book/02-getting-started/05-building-for-another-platform/) shows: `SNELLO_SYSROOT_linux_amd64`, `SNELLO_SYSROOT_linux_arm64`, `SNELLO_SYSROOT_windows_amd64` and `SNELLO_SYSROOT_windows_arm64`; read on any system where it is set | the files of the cross packages on Debian and Ubuntu for the other Linux, of Visual Studio's Build Tools on Windows for Windows; anywhere else a build for that target is refused, saying which variable to set |
| `TMPDIR`; on Windows `TMP`, then `TEMP` | The directory builds work in | the system's temporary directory |

## snello env

`snello env` prints what a build in the current directory reads: one setting a line, with its value and where the value came from. It answers the questions behind most build problems at a glance, such as which clang a build picked or whether it uses your sysroot, and its output can be pasted into a bug report. On a Mac, it prints something like this, with your machine's paths:

```text
$ snello env
VERSION                       snello 0.1.0 (8477985) stable darwin/arm64  this binary
TARGET                        darwin/arm64                                this machine; -target names another
CLANG                         /usr/bin/clang                              on the path
CC                            /usr/bin/cc                                 on the path
SNELLO_CACHE                  /Users/ana/Library/Caches/snello            the system's cache directory
SNELLO_MODCACHE               /Users/ana/Library/Caches/snello-modules    beside the runtime's cache
SNELLO_SYSROOT_linux_amd64    not set                                     a build for linux/amd64 reads it when set
SNELLO_SYSROOT_linux_arm64    not set                                     a build for linux/arm64 reads it when set
SNELLO_SYSROOT_windows_amd64  /opt/xwin                                   SNELLO_SYSROOT_windows_amd64
SNELLO_SYSROOT_windows_arm64  not set                                     a build for windows/arm64 reads it when set
TMPDIR                        /var/folders/4m/T                           TMPDIR
MODULE                        /Users/ana/app/snello.mod                   module app, snello 0.1.0
```

- A compiler is shown as the file that would run, found on the path or named by its variable, or noted as not found, with `snello doctor` to run.
- A sysroot is listed for each target that takes one, which is why there is none for macOS.
- The module is the nearest `snello.mod` here or above, with its version line, or none. A module file that does not read is named with the reason in the last column, so a build's failure is foreseen here.

`snello env NAME` prints one value alone, for a script, such as `snello env CLANG`, and an empty line for a setting that is not set. `snello env -json` prints every setting as JSON, name to value, for an editor, and `snello env -json NAME` the one named.

There is no way to set a value through `snello`. The environment is the one source, so what `env` prints is what a build sees, and nothing is kept in a file to forget. `snello doctor` says whether the toolchain works; `snello env` says what is set.

## Compilers and linkers

A message about a compiler says which variable named it:

```text
CC names /opt/cc, not found: install it with xcode-select --install, or set CC
```

A target's linker, `ld.lld` for Linux and `lld-link` for Windows, is found beside the clang a build runs, or on the path. So LLVM's directory need be on the path only for clang itself, unless `CLANG` names it.

The target in a sysroot's variable is spelled as `-target` spells it, with the slash an underscore: `-target linux/amd64` reads `SNELLO_SYSROOT_linux_amd64`.
