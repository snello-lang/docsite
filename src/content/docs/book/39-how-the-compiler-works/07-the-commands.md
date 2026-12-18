---
title: "39.7. The commands"
description: "Which snello commands run the whole pipeline and which stop partway or print what a step made."
---
These commands run the pipeline, or part of it:

| Command | What it does |
|---|---|
| `snello build` | runs it whole |
| `snello run` | builds and runs |
| `snello debug` | builds for a debugger and starts one |
| `snello test` | generates a `main` that runs the package's tests, and builds that, as [Running the tests](/book/16-testing/03-running-the-tests/) shows |
| `snello check` | stops after the checker, and reports what it found |
| `snello emit` | prints the IR module a build would compile |
| `snello lex`, `snello parse` | print the tokens and the tree |
| `snello env` | prints what a build reads, and where each setting comes from |
| `snello doctor` | tries each piece of the toolchain as a build uses it |

`-target SYSTEM/PROCESSOR` builds for another platform with that platform's system files, as [Building for another platform](/book/34-platforms/03-building-for-another-platform/) shows. [The snello command](/book/32-the-snello-command/) has every command.
