---
title: "15.5. C that differs between systems"
description: "A package that binds a system's own interface writes a C file for each system, named for its platform, beside its Snello files."
---
A system's own interface differs from one system to the next. A package binding it writes a C file for each, named for its platform as its [Snello files are](/book/02-getting-started/08-packages/#files-for-one-platform):

| File | Compiled into a program built for |
|---|---|
| `shim_linux.c` | Linux only |
| `shim_darwin.c` | macOS only |
| `shim_windows.c` | Windows only |
| `shim_unix.c` | either Unix, Linux or macOS |
| `shim.c` | every platform |

A header is chosen the same way, and so are the package's `.snello` files. So a constant or a function that differs between systems sits in a file of its own beside its C.

`sysname` in the example asks the kernel its name: from `/proc` on Linux, from `sysctl` on macOS, and from ntdll's `RtlGetVersion` on Windows:

```text
sysname/
    sysname.snello           func Matches() bool { return isKernel(kernel) }; func isKernel(name ref string) bool
    sysname_linux.snello     const kernel = "Linux"
    sysname_darwin.snello    const kernel = "Darwin"
    sysname_windows.snello   const kernel = "Windows_NT"
    sysname_linux.c          reads /proc/sys/kernel/ostype
    sysname_darwin.c         asks sysctlbyname("kern.ostype")
    sysname_windows.c        asks RtlGetVersion for the platform, Windows NT
```

```c
#include "sysname.snello.h"

#include <string.h>
#include <sys/sysctl.h>

bool snm_sysname_isKernel(sn_string name) {
    char buf[64];
    size_t len = sizeof buf;
    if (sysctlbyname("kern.ostype", buf, &len, NULL, 0) != 0) {
        return false;
    }

    return strlen(buf) == (size_t)name.len && memcmp(buf, name.ptr, (size_t)name.len) == 0;
}
```

Each platform's build sees one definition of `isKernel` and one `kernel`, and the program prints `true` on Linux, on macOS and on Windows.

A C file named for a system or processor Snello does not build for, `shim_freebsd.c` or `cpu_ppc64le.c`, is left out. So a C library copied into a package whole, with a file for every processor, needs no file renamed.
