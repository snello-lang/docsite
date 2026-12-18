---
title: "2.3. Hello"
description: "Building a single-file program with snello build, a debug build that checks memory, and the cache that makes later builds fast."
---
A program need not be a module: a single file in a package `main` with a `func main()` builds and runs on its own.

```snello
package main

import "fmt"

func main() {
	fmt.Println("hello, snello")
}
```

Save it as `hello.snello` and build it:

```sh
snello build hello.snello
./hello
```

## What snello build writes

`snello build` writes a native executable in the current directory:

- Given a file, it names the executable after the file. The file name must end in `.snello`.
- Given a directory, `snello build DIR`, it builds every `.snello` file in it as one program, named after the directory. [Packages](/book/02-getting-started/08-packages/) comes to this.
- Built for Windows, the executable's name ends in `.exe`.

The binary contains Snello's runtime and nothing else. It does not need the compiler, or anything the compiler was built with, to run.

More programs are under [`examples/`](https://github.com/snello-lang/snello/tree/main/examples) in Snello's repository, each with the output it prints beside it.

## A debug build

`snello build` writes LLVM IR and has clang compile it, with clang's optimizer.

`snello build -debug FILE` builds the same program with a checking runtime. It stops the program on a value used after its release, and reports, at the end, the values never released. A program that passes the checker never trips it, so it is a tool for finding the compiler's mistakes, not the program's. [Checking the drops](/book/05-ownership/08-checking-the-drops-snello-build--debug/) says what it catches and why.

## The cache

The first build compiles Snello's runtime, the C every program links, and keeps it in your system's cache directory, which [The cache](/book/32-the-snello-command/08-the-cache/) names for each system. Every later build with the same compiler and mode compiles only the program, and its link takes the runtime's optimized code from the cache. That makes a build take a fraction of a second.

- `SNELLO_CACHE=DIR` keeps the cache in `DIR` instead.
- `SNELLO_CACHE=off` compiles the runtime with every build.
- Removing the directory clears the cache.
