---
title: "15.7. Checking a package on its own"
description: "snello check tally checks the package as the library it is, bindings included; snello build of the program compiles the package's C beside the runtime and…"
---
`snello check tally` checks the package as the library it is, bindings included; `snello build` of the program compiles the package's C beside the runtime and links it. A package that declares a function without a body and has no `.c` file beside it is refused when it is imported, naming the function, and so is a package shipping a file under the name of the header the compiler writes.

The whole of this chapter is [`examples/bound/`](https://github.com/snello-lang/snello/tree/main/examples/bound) in the repository: `tally`, `mathx` and `sysname` beside a program that uses the three, with the output it prints beside the directory.
