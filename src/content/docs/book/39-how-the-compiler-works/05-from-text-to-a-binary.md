---
title: "39.5. From text to a binary"
description: "How a build compiles the program's module, links it with cached runtime and package objects, writes the trace table and sets each task's stack."
---
After the emitter, a build compiles and links:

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

## The runtime is compiled once

The runtime is compiled once for each compiler and set of flags, and kept in a cache, as Go keeps its build cache. An entry is named by a hash of the runtime's sources and headers, the compiler and the flags. A build that finds the system headers changed makes the entry anew.

So a build compiles only the program and links the runtime's objects. That is why the second build on a machine is fast and the first is not.

## The standard packages are linked as needed

A build writes one module, the program's. It links that module with an object for each standard package its code calls.

A package's object holds every function of the package that is not generic. It is compiled once for each compiler, platform and kind of build, and kept in `packages/` beside the package's export data. So an edit of the program compiles the program's module alone.

The build links the packages the program's code names, and the ones those name in turn, as a linker takes from an archive the members it needs:

- A program that only prints a string links no package's object at all.
- What a linked package holds that nothing reaches is left out by the link.

Each package's object drops its own variables when the program ends.

## A release build optimizes the whole program

A release build links with link-time optimization. The modules and the runtime are compiled to IR and optimized together, so a runtime function a program calls in a loop is written into it in place of the call.

The optimization is ThinLTO. It optimizes each module apart, with the functions it inlines imported from the others. It keeps what it made of each module in a cache, `lto/` in the part of Snello's cache that is this compiler's own, so a build after an edit optimizes again only the program's module. [Fast builds](https://github.com/snello-lang/snello/blob/main/_docs/design/18-fast-builds.md) has the design.

## The trace table

A release build links twice:

1. The first link runs the optimizer, and keeps the objects it wrote, with their functions and their lines. On Windows, the first link's image is read instead.
2. From that, the compiler writes the trace table, the one a panic walks to print its frames by name and line, as [What a panic prints](/book/17-errors/06-what-a-panic-prints/) shows.
3. The final link joins the table in. On Linux, it strips the debugging sections a release build has no more use for.

Then two things are written into the finished binary in place: each anchor's address for the trace, and the bound of each task's stack.

A debug build links once. Its objects are native already, each with its line tables, and the table is read from them.

## The stack bound

The stack bound is the one analysis that reads the binary rather than the source. After the link, the compiler reads every function of the binary: its frame, and the calls it makes. It walks from the runtime's task entry to the deepest path of each spawn.

So most tasks run on a few kilobytes, packed beside others, and a spawn makes no system call, as [A task's stack](/book/10-concurrency/05-how-it-runs/#a-tasks-stack) shows.

Whatever the analysis does not understand makes the task unbounded, never smaller. A failure of the analysis leaves every task on a large guarded stack, and never fails a build.
