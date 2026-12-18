---
title: "39.5. From text to a binary"
description: "The runtime is compiled once for each compiler and set of flags and kept in a cache, as Go keeps its build cache: an entry is named by a hash of the…"
---
```mermaid
flowchart TD
    mod["the IR module"] --> obj["the program's object"]
    pkgs["standard packages' objects,<br/>compiled once, kept in SNELLO_CACHE:<br/>those the program's code calls"] --> first
    cache["the runtime's sources,<br/>embedded"] --> rtobj["runtime objects, compiled once<br/>per compiler and flags,<br/>kept in SNELLO_CACHE"]
    bind["the C side of a package<br/>that binds C"] --> bobj["its objects"]
    obj --> first["first link, with LTO:<br/>one optimized image"]
    rtobj --> first
    bobj --> first
    first --> table["the trace table, read from the<br/>object the optimizer kept"]
    table --> final["final link, with the table"]
    final --> patch["each anchor's address and<br/>each task's stack bound<br/>written into the binary"]
    patch --> bin["the binary"]
```

The runtime is compiled once for each compiler and set of flags and kept in a cache, as Go keeps its build cache: an entry is named by a hash of the runtime's sources and headers, the compiler and the flags, and a build that finds the system headers changed makes the entry anew. A build therefore compiles only the program and links the runtime's objects, which is why the second build on a machine is fast and the first is not.

A build writes one module, the program's, and links it with an object for each standard package its code calls. A package's object holds every function of the package that is not generic, compiled once for each compiler, platform and kind of build and kept in `packages/` beside its export data, so that an edit of the program compiles the program's module alone. The build links the packages the program's code names and the ones those name in turn, as a linker takes from an archive the members that resolve a symbol: a program that only prints a string links no package's object at all, and what a linked package holds that nothing reaches is left out by the link. Each package's object drops its own variables when the program ends, through a function `main` calls for each package linked. A release build links with link-time optimization: the modules and the runtime are compiled to IR and optimized together, so a runtime function a program calls in a loop is written into it in place of the call. The optimization is ThinLTO, which optimizes each module apart with the functions it inlines imported from the others, and keeps what it made of each in a cache, `lto/` in the cache directory, so that a build after an edit optimizes again only the program's module; with LLVM's linkers the compiler runs those per-module compiles itself and keeps their objects, and where clang and the linker come from different LLVM releases a Windows link optimizes all of it as one ([Fast builds: whole-program optimization at the speed of a cached build](https://github.com/snello-lang/snello/blob/main/_docs/design/18-fast-builds.md)). Such a build links twice. The first link runs the optimizer and keeps the objects it wrote, one for each module on Linux and macOS, with their functions and their lines; on Windows the first link's image is read instead. From that the compiler writes the trace table, the one a panic walks to print its frames by name and line (chapter 17), and the final link joins the table in, on Linux stripping the debugging sections a release build has no more use for. Then two things are written into the finished binary in place: each anchor's address for the trace, found by its symbol, and the bound of each task's stack. A debug build links once, its objects native already, each with its line tables, and the table is read from them.

The stack bound is the one analysis that reads the binary rather than the source. After the link, [`compiler/stack`](https://github.com/snello-lang/snello/tree/main/compiler/stack) reads every function as the system's disassembler prints it, its frame from the instructions that move the stack pointer and the calls it makes, and walks from the runtime's task entry to the deepest path of each spawn, so that most tasks run on a few kilobytes packed beside others and a spawn makes no system call (chapter 10). Whatever it does not understand makes the task unbounded, never smaller, and a failure of the analysis leaves every task on a large guarded stack and never fails a build.
