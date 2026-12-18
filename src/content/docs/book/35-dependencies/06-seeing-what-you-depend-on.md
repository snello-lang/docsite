---
title: "35.6. Seeing what you depend on"
description: "snello deps lists every module a program builds against by version and who requires it, and snello deps -why shows the chain that brings one in."
---
`snello deps` prints every module the program builds against by version, with the version selected. Indented under each, it prints who requires which version:

```text
$ snello deps
https://github.com/snello-lang/regexp 0.2.3
    0.2.3 by the program
    0.2.1 by https://github.com/x/scan 1.0.0
https://github.com/snello-lang/unicode 0.4.1
    0.4.1 by https://github.com/snello-lang/regexp 0.2.3
https://github.com/x/scan 1.0.0
    1.0.0 by the program
```

A program with no dependency by version prints `no dependencies by version`.

`snello deps -why` prints the chain that brings a module in, from the program. It takes a name your `snello.mod` requires, `-why NAME`, or any module `snello deps` lists, `-why URL`:

```text
$ snello deps -why https://github.com/snello-lang/unicode
the program -> https://github.com/snello-lang/regexp 0.2.3 -> https://github.com/snello-lang/unicode 0.4.1
```
