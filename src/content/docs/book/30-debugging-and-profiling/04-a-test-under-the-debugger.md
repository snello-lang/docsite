---
title: "30.4. A test under the debugger"
description: "snello test -c -debug builds a package's tests into a program for a debugger, which then runs the one test to stop in."
---
`snello test -c -debug DIR` builds a package's tests into a program for a debugger, and does not run it. The program is `shapes.test` for the package `shapes`, or where `-o FILE` says, with the debugging information beside it.

The program takes the flags `snello test` passes it. So a debugger runs the one test it is to stop in, by its name, in the package's directory, where the tests find their `testdata`:

```sh
$ snello test -c -debug -o shapes.test shapes
$ cd shapes && lldb -- ../shapes.test -run ^TestArea$
```

A test program is built for a debugger only this way. `snello test` itself runs a release build, as [Running the tests](/book/16-testing/03-running-the-tests/) says, and refuses `-debug` without `-c`.
