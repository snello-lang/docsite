---
title: "B.1. Chapter 2: Getting started"
description: "How Snello's modules, commands, dependencies and builds compare with Go's go.mod, go.sum and go commands."
---
This page maps [Getting started](/book/02-getting-started/) onto Go: the module file, the commands, dependencies and builds. Packages and methods work as in Go: a directory is a package whose files share one package clause, and a method is declared in the package of its receiver's type.

## The module

| Go | Snello |
|---|---|
| `go.mod` with `module`, `go`, `require path version` and `replace path => dir` | `snello.mod` with `module name`, `snello 0.1.0`, `require name dir`, `require name url version` and `link name`, and nothing else. The module's name is one word. It names the package at the module's root, and never starts every import path, as Go's module path does. A requirement names a directory, as Go's `replace` does, or a git repository and a version, which names the tag `vX.Y.Z`, as in Go |
| No command starts a project; `go mod init` writes `go.mod` alone | `snello new DIR` writes a module in a new directory: `snello.mod`, a `main.snello`, and a `main_test.snello` that passes `snello test` |
| `go mod init example.com/app` writes `go.mod` in the current directory | `snello init` writes `snello.mod` in the current directory, and `snello init DIR` in another. The module is named for the directory unless `-name NAME` gives another name. The file names the compiler's own version: `snello 0.1.0` from a 0.1.0 compiler. A directory that already has a module file is refused, as in Go |
| `go 1.27.4` names the oldest Go that builds the module; a `go.mod` without the line is read as `go 1.16`, silently | `snello 0.1.0` names the oldest Snello that builds the module, as a Semantic Versioning version, `0.2.0-rc.1` included. A file without the line is read as `0.1.0`, the first release, with a warning on every command that builds, checks or tests the module. A version later than the compiler's is refused, as Go refuses one with `GOTOOLCHAIN=local`: nothing is fetched |
| `import "example.com/app/shapes"`: the module path starts every import | `import "shapes"`: a directory under the root. The root itself is imported by the module's one-word name, `import "geo"`, and a dependency by its required name |
| An import path is found in the standard library, then in the module, then through `replace` and the module cache | The standard library, then the module, then the `require` lines: a directory, or a version that `git` fetches into the module cache, `SNELLO_MODCACHE`. There is no proxy and no checksum database |

## Dependencies

[Dependencies](/book/35-dependencies/) has the full story.

| Go | Snello |
|---|---|
| `go.sum` holds the `h1:` hash of the `go.mod` of every module version in the build, and of its files when a package of it is built. `go mod tidy` and `go get` write it, a build missing a line stops, and a mismatch is a `SECURITY ERROR` naming two hashes | `snello.lock` holds one line for each module reached by version: its commit and the `h1:` hash of its files. The build writes it itself and checks it on every build. A moved tag stops the build, naming both commits |
| `go get example.com/re@latest` adds or changes a requirement, and `go get example.com/re@none` drops it | `snello add [re] URL [VERSION]` requires the latest release, or the version named, under the module's own name unless one is given. `snello remove re` drops it, and is refused while a file of the module still imports `re`. Both leave `snello.mod` as it was when the fetch or the check fails ([Using a library](/book/35-dependencies/01-using-a-library/), [Removing](/book/35-dependencies/05-removing/)) |
| `go get -u ./...` raises every dependency, the indirect ones too, within its major version | `snello update [NAME...]` raises what `snello.mod` requires to its latest compatible release: the one sharing its first number other than zero, as Cargo reads SemVer, where Go reads every `v0` as one. `-major` crosses majors, with no new import path to write |
| `go mod tidy` adds and drops requirements and `go.sum` lines from the imports | No such step: the build writes `snello.lock` itself, and `snello remove` drops a requirement once nothing imports it |
| `go mod graph` and `go mod why -m` | `snello deps` prints each module with its selected version and who requires which. `snello deps -why NAME`, or `-why URL`, prints the chain from the program |
| `go mod download` fills the module cache; `go mod vendor` copies dependencies into the repository | `snello fetch` fills the module cache. There is no vendoring: a dependency is fetched and checked against the lock file |

Minimal version selection picks the highest version required. Two versions that are not compatible are refused: `1.x` and `2.x`, `0.2.x` and `0.3.x`, or `0.0.3` and `0.0.4`. An import path never carries `/v2`.

## Running and building

| Go | Snello |
|---|---|
| `go run file.go` builds into a temporary directory and runs the program. A program's failure is reported as `exit status 3`, and `go` exits with its own status 1 | `snello run FILE` or `snello run DIR`. The arguments after the path are the program's. The program's exit code is the command's, 3 for 3, and nothing is left behind |
| `go build` in a directory, or `go build file.go` for one file | `snello build DIR`, or `snello build FILE` for one file |
| `GOOS=linux GOARCH=arm64 go build`, with cgo a `CC` for the target and its sysroot | `snello build -target linux/arm64`, a flag. The runtime is C, so another Linux takes lld and the target's C library, from a distribution's cross packages or from a sysroot named by the target's variable, `SNELLO_SYSROOT_linux_arm64`. Windows takes clang, `lld-link`, and Microsoft's SDK and C runtime, from Visual Studio's Build Tools on Windows or a sysroot the target's variable names elsewhere, and the program is `NAME.exe`, as in Go. macOS is built for on macOS alone ([Building for another platform](/book/02-getting-started/05-building-for-another-platform/)) |

## Files for a platform, and code in C

| Go | Snello |
|---|---|
| `poll_linux.go`, `poll_arm64.go` and `poll_darwin_arm64.go` are built for their platform alone. `//go:build linux` chooses inside a file. A file named for a system Go knows, and the build is not for, is left out | The same file names, for `.snello`, `_test.snello`, `.c` and `.h` files, and the same list of words, with `unix` among them: `poll_unix.snello` is built for Linux and macOS and not for Windows. Go builds a `poll_unix.go` everywhere and takes `unix` only in a build line. Snello has no build line. A file for a platform Snello does not build for is left out, as in Go, and a name beginning with `.` or `_` is no file of the package ([Packages](/book/02-getting-started/08-packages/)) |
| Functions implemented in assembly are declared without a body. cgo binds C through `import "C"` and `#cgo LDFLAGS: -lm` comments | A package declares a function without a body and defines it in C beside the package, under the symbol the compiler derives and in the header it writes ([Binding C](/book/15-binding-c/01-a-function-c-defines/)). The main package may not. A system library is `link m` in `snello.mod` |
