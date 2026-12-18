---
title: "15.5. C that differs between systems"
description: "A system's own interface differs from one system to the next, and a package binding it writes a C file for each, named for its platform as chapter 2's…"
---
A system's own interface differs from one system to the next, and a package binding it writes a C file for each, named for its platform as chapter 2's Snello files are: `shim_linux.c` is compiled only into a program built for Linux, `shim_darwin.c` only into one for macOS, `shim_windows.c` only into one for Windows, `shim_unix.c` into one for either Unix, Linux or macOS, and `shim.c` into every one. A header is chosen the same way, and so are the package's `.snello` files, so a constant or a function that differs between systems sits in a file of its own beside its C. `sysname` in the example asks the kernel its name, from `/proc` on Linux, from `sysctl` on macOS and from ntdll's `RtlGetVersion` on Windows:

```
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

Each platform's build sees one definition of `isKernel` and one `kernel`, and the program prints `true` on Linux, on macOS and on Windows, where the compiler's tests run it as on the others. A C file named for a system or processor Snello does not build for, `shim_freebsd.c` or `cpu_ppc64le.c`, is left out, so a C library copied into a package whole, with a file for every processor, needs no file renamed.
