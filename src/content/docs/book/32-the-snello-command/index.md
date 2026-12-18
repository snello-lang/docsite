---
title: "32. The snello command"
description: "The snello command: starting a module, its dependencies, building, running, testing, documentation, formatting, checking your system, and its version."
---
`snello` is one program that does everything. It starts a module, changes and shows its dependencies, builds, runs, tests and formats a program, checks your system, and says what version it is.

This chapter goes through its commands one page at a time. By its end you can start a module, build and run it, format it, and find out why a build on your machine fails.

`snello help` lists the commands, each with a line:

```text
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
    test       build and run the tests of a package, or of every package below a directory
    update     raise dependencies to their latest compatible releases
    version    print the version, commit, channel and platform

Run snello help COMMAND for a command's flags and arguments.
```

`snello help COMMAND`, or `-h` after a command, prints one command's usage and flags.

A command line given wrongly says how, and what to run for help, and exits with 2:

- an unknown command: `snello: unknown command "x"; run snello help`;
- a flag the command does not take: the flag, followed by the command's usage line.

The reasoning behind the module file and its `snello` line is in the design note [Packages and modules](https://github.com/snello-lang/snello/blob/main/_docs/design/08-packages.md).
