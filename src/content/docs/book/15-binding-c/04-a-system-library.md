---
title: "15.4. A system library"
description: "How the module file names a system library that a package's C calls, with one link line per library."
---
C that calls a library installed on the machine needs that library at the link. The module file, `snello.mod`, says which, one line per library, by the name the linker knows:

```text
link m
```

That is the math library. It becomes `-lm` when every program that imports a package of the module is linked. `link sqlite3` or `link z` name the SQLite or zlib libraries the same way.

- On Windows the C runtime holds the C library and its mathematics in one, which every program links. So `link m` and `link c` link nothing more there, and a module that names them builds on every system.
- A flag or a path is refused: the line names a library, and the system's linker finds it.

Binding one of its functions is then the one-line definition:

```snello ignore
package mathx

// Cbrt is the cube root of x, from the system's math library.
func Cbrt(x f64) f64
```

```c
#include "mathx.snello.h"
#include <math.h>

double snm_mathx_Cbrt(double x) {
    return cbrt(x);
}
```
