---
title: "15.7. Checking a package on its own"
description: "How to check a package that binds C on its own with snello check, and what a build refuses."
---
`snello check` checks the package as the library it is, bindings included:

```sh
snello check tally
```

`snello build` of the program compiles the package's C beside the runtime and links it.

Two packages are refused when they are imported:

- a package that declares a function without a body and has no `.c` file beside it, naming the function;
- a package shipping a file under the name of the header the compiler writes.

The whole of this chapter is the [bound example](https://github.com/snello-lang/snello/tree/main/examples/bound) in Snello's repository: `tally`, `mathx` and `sysname` beside a program that uses the three, with the output it prints beside the directory.
