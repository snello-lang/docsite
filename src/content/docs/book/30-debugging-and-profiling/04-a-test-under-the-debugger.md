---
title: "30.4. A test under the debugger"
description: "snello test -c -debug DIR builds a package's tests into a program for a debugger, shapes.test for the package shapes, or where -o FILE says, with the…"
---
`snello test -c -debug DIR` builds a package's tests into a program for a debugger, `shapes.test` for the package `shapes`, or where `-o FILE` says, with the debugging information beside it, and does not run it. The program takes the flags `snello test` passes it, so a debugger runs the one test it is to stop in by its name, in the package's directory, where the tests find their `testdata`:

```
$ snello test -c -debug -o shapes.test shapes
$ cd shapes && lldb -- ../shapes.test -run ^TestArea$
```

A test program is built for a debugger only this way: `snello test` itself runs a release build, as chapter 16 says, and refuses `-debug` without `-c`.
