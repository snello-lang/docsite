---
title: "39. How the compiler works"
description: "The steps snello takes to turn a program's text into a binary: what each step takes, what it decides, and what it hands on."
---
`snello` is one program, written in Go. It carries inside it everything a build needs except the system's compilers, clang and the C compiler: the standard library's source, and the C runtime every program links against.

A build is a short sequence of steps. This chapter walks them in order: what each takes, what it decides and what it hands on. Knowing them tells you where an error comes from, why the first build on a machine is slower than the next, and what a debug build changes.

For the reasoning behind each decision, see the [design notes](https://github.com/snello-lang/snello/tree/main/_docs/design) in Snello's repository.
