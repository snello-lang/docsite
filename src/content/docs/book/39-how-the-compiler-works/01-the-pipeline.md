---
title: "39.1. The pipeline"
description: "The steps of a build, from the files to the binary, which snello build runs once, left to right, before it exits."
---
A build takes a program's files through these steps, from left to right:

```mermaid
flowchart LR
    src[".snello files<br/>and snello.mod"] --> load["importer<br/>loads the packages"]
    load --> scan["scanner<br/>tokens"] --> parse["parser<br/>syntax tree"] --> check["checker<br/>types, moves, borrows, Send"]
    check --> ir["emitter<br/>LLVM IR: the program's module"] --> clang["clang<br/>-O2 in a release build"]
    clang --> link["link<br/>LTO in a release build"]
    rt["runtime objects,<br/>from the cache"] --> link
    std["standard packages:<br/>export data and objects,<br/>from the cache"] --> check
    std --> link
    link --> trace["trace table<br/>written in"] --> bounds["stack bounds<br/>written in"] --> bin["the binary"]
```

Nothing in the pipeline is a daemon or a server. `snello build` runs the steps once, left to right, and exits.
