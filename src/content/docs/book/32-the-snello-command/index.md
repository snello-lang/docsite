---
title: "32. The snello command"
description: "The design of the module file and its snello line is decision 6 of Packages and modules."
---
The design of the module file and its `snello` line is decision 6 of [Packages and modules](https://github.com/snello-lang/snello/blob/main/_docs/design/08-packages.md). The command is [`cmd/snello/`](https://github.com/snello-lang/snello/tree/main/cmd/snello), its checks of the system [`compiler/toolchain/`](https://github.com/snello-lang/snello/tree/main/compiler/toolchain), and its version [`compiler/version/`](https://github.com/snello-lang/snello/tree/main/compiler/version).

`snello` is one program that does everything: it starts a module, changes and shows its dependencies, builds, runs, tests and formats a program, checks your system, and says what it is. `snello help` lists the commands, each with a line, and `snello help COMMAND`, or `-h` after a command, prints one command's usage and flags:

```
$ snello help
snello builds, checks and tests Snello programs.

Usage:

	snello COMMAND [ARGUMENTS]

The commands are:

    add        require a dependency by version, its latest release unless one is named
    build      compile a program, a file or a directory, to a binary
    check      check a program, or a package, and print its errors
    debug      build a program for a debugger and run it under one
    deps       print the dependencies by version, and who requires each
    doc        print a package's documentation, or a name's
    doctor     check what a build needs, and say how to fix what is missing
    emit       print the IR that build compiles
    env        print what a build reads here, each with where it comes from
    fetch      fetch every dependency into the module cache, for a build with no network
    fmt        lay out Snello files in the language's one form, in place
    help       print the commands, or a command's help
    init       start a module, writing its snello.mod
    lex        print the tokens of a source file
    lsp        serve an editor the Language Server Protocol on standard input and output
    new        start a module in a new directory, with a program and its test
    parse      print the syntax tree of a source file, with its comments
    remove     take dependencies out of snello.mod, once nothing imports them
    run        build a program, run it with ARGS, and leave no file
    test       build and run the tests of a package
    update     raise dependencies to their latest compatible releases
    version    print the version, commit, channel and platform

Run snello help COMMAND for a command's flags and arguments.
```

A command line given wrongly says how, and what to run for help, and exits 2: `snello: unknown command "x"; run snello help`, or a flag the command does not take followed by its usage line.
