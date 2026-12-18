---
title: "39.4. The emitter"
description: "How the emitter turns the checked program into LLVM IR for clang, and what it decides: memory layout, evaluation order, releases and panics."
---
The compiler builds through LLVM alone. The emitter turns the checked program into an LLVM IR module and hands it to clang. Clang reads the IR into the same optimizer that compiles the runtime, so the program and the runtime are optimized as one.

A build's module holds the program's own code, and the instances of the generic functions it uses, the library's among them. Each standard package's other code is a module of its own, compiled once and kept, as [From text to a binary](/book/39-how-the-compiler-works/05-from-text-to-a-binary/) shows.

The emitter decides:

- the shape of every value in memory;
- the order of evaluation;
- where each value is released;
- how a panic finds the values still to release.

Every function it writes goes in one text section of the program's own. That is the only code in which the scheduler takes a task off its worker, as [How tasks run](/book/10-concurrency/08-how-tasks-run/) says. The C library, and a package's C side, are outside it and are never interrupted.

A generic function is written once per instance, from a worklist that ends when no new instance is asked for. A trait's default method is one such instance per implementing type.
