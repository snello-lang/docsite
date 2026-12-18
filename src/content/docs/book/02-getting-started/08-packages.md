---
title: "2.8. Packages"
description: "Growing a program past one file: packages, the snello.mod module file, the Snello version a module needs, file names for a platform, and dependencies."
---
A program grows past one file the way a Go program does: a directory is a package, and a module file names the tree the packages live in.

- Each `.snello` file in a directory begins with the same package clause, and the files see each other's declarations.
- The directory the program is in is the main package. `snello build DIR` builds every file in it into a binary named after the directory.
- `snello build FILE` still builds the one file alone, as `go run hello.go` does.

## The module file

A file `snello.mod` at the root of the tree marks the module, and an import names a directory under the root:

```text
app/
    snello.mod          module app, snello 0.1.0: it marks the root, names the module and the version
    main.snello         package main; import "shapes"
    shapes/
        shape.snello    package shapes
        area.snello     package shapes
```

```snello ignore
package main

import (
	"fmt"
	"shapes"
)

func main() {
	c := shapes.Circle{Radius: 2}
	fmt.Println(shapes.Area(c))
}
```

`snello init` makes the current directory the root of a module, and `snello init DIR` another directory. It writes `snello.mod` with two lines:

- the module's name, which is the directory's;
- the version of Snello the module is written for, which is the version of the compiler that ran it.

`init` refuses a directory that has a module file already. The lines may stand anywhere in the file; `init` writes them first, where a reader looks:

```text
$ snello init
snello init: wrote /home/me/app/snello.mod
$ cat snello.mod
module app

snello 0.1.0
```

The module may be named other than its directory, `snello init -name geo`. It must be when the directory's name is no module's name: a name with a space in it, or a standard package's, `net`.

## The module's name

The name is what the module calls itself. Every module file has one: a file without the line is refused, `no module line: name the module, module NAME`.

The name names the package at the module's root:

- A library of one package keeps its files at the root, beside `snello.mod`, as a Go module does. `snello test .`, `snello check .` and `snello doc` take it there.
- Its tests, and the packages under it, import it by the name: `import "geo"` in a module named `geo`.
- Every other package of the module is named by its directory, `import "shapes"`. It is never named by the module's name and the directory, `geo/shapes`, which is refused with the path to write.
- A program that requires the library imports it by the name its `require` line gives: the module's own, unless the program chooses another.

The [geometry example](https://github.com/snello-lang/snello/tree/main/examples/geometry) in Snello's repository is such a library. Its tests import it as `"geometry"`, and its package `polygon` imports it the same way.

## The Snello version

The version is a Semantic Versioning version: the oldest release that compiles the module.

- A compiler older than the version refuses the module and says so, rather than failing on what it does not know: `/home/me/app/snello.mod:1: this module needs snello 0.3.0; this is snello 0.1.0: upgrade the compiler`.
- A pre-release, `0.1.0-alpha.1`, compiles a module written `snello 0.1.0`, since it is that release in the making.
- A module the program requires is checked the same way, by its own file.
- A program with no module file above it, one file built on its own, is read as the version of the compiler building it.

A module file without the line is read as written for the first release, 0.1.0, so a new release never changes what it means. Every command that builds, checks or tests the module says so on standard error, with the line to add:

```text
warning: /home/me/app/snello.mod has no snello line: it is read as snello 0.1.0, the first release; add the line "snello 0.1.0"
```

## Files for one platform

A package that does something differently on each system writes a file for each, and names it for its platform, as Go does. Nothing inside a file chooses, so a listing of the directory shows which file is for which platform:

```text
poll/
    poll.snello              every platform: what the others share
    poll_linux.snello        Linux
    poll_darwin.snello       macOS
    poll_windows.snello      Windows
    poll_linux_test.snello   tests that run on Linux
```

| File | Built for |
|---|---|
| `poll.snello` | every platform |
| `poll_linux.snello` | Linux only |
| `poll_arm64.snello` | an arm64 processor only |
| `poll_darwin_arm64.snello` | macOS on arm64 only |
| `poll_unix.snello` | every Unix, Linux and macOS, and not Windows |
| `poll_unix_arm64.snello` | every Unix, on arm64 |

So code the two Unix systems share is one file, `poll_unix.snello`, beside `poll_windows.snello`.

The platform is the last part of the name, after an underscore. In a test file's name it comes before `_test`: `poll_linux_test.snello`.

Snello builds for `linux`, `darwin` and `windows`, on `amd64` and `arm64`. The files chosen are the ones for the platform the program is built for: the machine you are on, unless `-target` says otherwise. A file named for another system or processor, `poll_freebsd.snello` or `cpu_riscv64.c`, is left out, so a package can carry the files of every system.

The words a name may end in are Go's list:

- the systems `aix`, `android`, `darwin`, `dragonfly`, `freebsd`, `hurd`, `illumos`, `ios`, `js`, `linux`, `nacl`, `netbsd`, `openbsd`, `plan9`, `solaris`, `wasip1`, `windows` and `zos`;
- the processors `386`, `amd64`, `amd64p32`, `arm`, `armbe`, `arm64`, `arm64be`, `loong64`, `mips`, `mipsle`, `mips64`, `mips64le`, `mips64p32`, `mips64p32le`, `ppc`, `ppc64`, `ppc64le`, `riscv`, `riscv64`, `s390`, `s390x`, `sparc`, `sparc64` and `wasm`;
- and `unix`, for every system of that list that is a Unix.

A name ending in one of them, `decode_js.snello`, is for that platform and no other. Other names:

- A last word that is not among them is part of the name: `string_builder.snello`.
- So is a misspelt one: `poll_linx.snello` is built everywhere. Check the spelling.
- A file whose name begins with a dot or an underscore, an editor's lock or a file set aside, is no file of the package.
- A directory whose every file is for another platform is no package on this one: `every .snello file in poll is for another platform than darwin/arm64`.
- A file named on the command line, `snello build tool_linux.snello`, is built as named.

The same names choose a package's C files, as [C that differs between systems](/book/15-binding-c/05-c-that-differs-between-systems/) shows.

## Where an import is found

An import is answered in this order:

1. the standard library;
2. the module's directories;
3. a `require` line in `snello.mod`, which names a dependency and where it is.

A dependency on your own disk is a directory: `require regexp ../regexp`. The program then imports `"regexp"` and `"regexp/syntax"`. The directory is read where it is, as Go's `replace` reads one, and nothing about it is recorded.

A dependency is the directory it is, whatever it is required as. So two dependencies that each require a third share one copy of it, and a value of the third's types passes between them.

A directory or a dependency named as a standard package is refused, so `strings` is always the standard `strings`.

## Dependencies by version

A library someone publishes lives in a git repository, and a program requires it by the repository and a release:

```text
$ snello add https://github.com/snello-lang/regexp
required regexp https://github.com/snello-lang/regexp 0.2.0
```

`snello add` requires the library by the name its own `module` line gives, `regexp`. It writes `require regexp https://github.com/snello-lang/regexp 0.2.0` into `snello.mod`, and the program imports `"regexp"`.

The build fetches the release, tagged `v0.2.0`. It records the release's commit, and a hash of its files, in `snello.lock`, which you commit with the module file.

| Command | What it does |
|---|---|
| `snello update` | raises a dependency's version |
| `snello remove` | removes a dependency |
| `snello deps` | shows the dependencies |
| `snello fetch` | fetches them |

[Dependencies](/book/35-dependencies/) is the guide: versions, the lock file, updating, offline builds, private repositories, publishing a library, and what each error means.
