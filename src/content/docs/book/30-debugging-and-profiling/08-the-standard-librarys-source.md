---
title: "30.8. The standard library's source"
description: "The standard library is part of the compiler, with no copy on disk, and the debugging information names its files under /snello/std/, a place no file of…"
---
The standard library is part of the compiler, with no copy on disk, and the debugging information names its files under `/snello/std/`, a place no file of yours is. `snello debug` writes the library the program was built with into the cache directory and points the debugger there, so that a step into `fmt.Println` shows its source. A debugger started by hand can be pointed at a checkout of the repository: `settings set target.source-map /snello/std CHECKOUT/std` in lldb, `set substitute-path /snello/std CHECKOUT/std` in gdb. A step into the standard library shows optimized code, as a step into Rust's does: a line may be passed over, and a variable may be gone where its value is in no register.
