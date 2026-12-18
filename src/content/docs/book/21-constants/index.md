---
title: "21. Constants"
description: "A constant is a value the compiler computes and writes into the program."
---
A constant is a value the compiler computes and writes into the program. It is declared with `const`, at the top level of a file or inside a function, and an array's length is one too:

```snello ignore
const KB = 1 << 10
const MB = KB * KB
const Limit u8 = 3 * 80
const Greeting = "hello, " + Name
const Name = "snello"

var buffer [4 * KB]byte
```

[`compiler/internal/backendtest/testdata/constants.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/constants.snello) is the program this chapter is cut from: every kind of constant, built and set beside the same arithmetic done at run time.
