---
title: "35.6. Seeing what you depend on"
description: "snello deps prints every module the program builds against by version, the version selected, and, indented, who requires which version:"
---
`snello deps` prints every module the program builds against by version, the version selected, and, indented, who requires which version:

```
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

`snello deps -why NAME`, for a name your `snello.mod` requires, or `-why URL` for any module `snello deps` lists, prints the chain that brings it in, from the program:

```
$ snello deps -why https://github.com/snello-lang/unicode
the program -> https://github.com/snello-lang/regexp 0.2.3 -> https://github.com/snello-lang/unicode 0.4.1
```
