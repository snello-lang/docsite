---
title: "15.1. A function C defines"
description: "A function a package declares without a body is defined in C, in a .c file beside the package, through a header the compiler writes."
---
A function declared without a body in a package is defined in C. The compiler gives it a symbol from the package's path and the function's name. The package's `.c` files, beside its `.snello` files, define it under that symbol. Here is a package `tally` whose counter lives on the C side:

```snello ignore
package tally

func open(start int) int
func add(handle int, n int) int
func release(handle int)
func Live() int
```

For these the compiler writes a header, `tally.snello.h`, into the build. It holds the prototype each Snello signature means: `sn_int snm_tally_add(sn_int handle, sn_int n);` for `add`. The package's C includes that header and defines the functions:

```c
#include "tally.snello.h"

static int64_t live;

sn_int snm_tally_add(sn_int handle, sn_int n) {
    struct counter *c = (struct counter *)(intptr_t)handle;
    c->n += n;
    return c->n;
}
```

A definition that disagrees with its declaration, a parameter too few or a type too wide, is an error the C compiler reports, since the header says what the Snello side expects.

The symbol is never anything but the derived one. A function of a system library is reached through a definition of one line that calls it, as `mathx` does in [A system library](/book/15-binding-c/04-a-system-library/).

Only a package binds C. The main package is refused a function without a body. So the C side of a program is always a directory a reader can find, and a program that needs none is never near one.
