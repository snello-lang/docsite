---
title: "30.5. Stopping, stepping and printing"
description: "A breakpoint is set at a line of a file, and the debugger stops there with the source around it."
---
A breakpoint is set at a line of a file, and the debugger stops there with the source around it. In lldb:

```
(lldb) breakpoint set -f main.snello -l 19
(lldb) run
* thread #1, stop reason = breakpoint 1.1
    frame #0: prog`sum(n=7) at main.snello:19
   18  	    for i := 0; i < n; i++ {
-> 19  	        total += i
   20  	    }
(lldb) frame variable
(sn_int) n = 7
(sn_int) total = 0
(sn_int) i = 0
(lldb) next
    frame #0: prog`sum(n=7) at main.snello:18
(lldb) bt
  * frame #0: prog`sum(n=7) at main.snello:18
    frame #1: prog`main at main.snello:51
```

In gdb the same session is `break main.snello:19`, `run`, `info args`, `info locals`, `next` and `bt`.

Every local and parameter is shown under its own name, in the block that declares it, so the `j` of a second loop is `j` and not the first loop's. A closure's captured variables are shown under their own names inside the closure.

A function of your own is shown as your program names it, as a panic's trace names it: `sum`, a method `Grid.At`, a closure `main.func1`, a function of your own package `geo.Area`. A breakpoint on a function is set by that name, `breakpoint set -n sum` in lldb and `break sum` in gdb, and a breakpoint at a line needs no name. A function of the standard library is shown by its symbol, the name it has in the binary, `sn_fmt_Println`, which the optimizer may have written into its caller. A profiler shows symbols too: `sn__sum`, `sn_main` for `main`, a method its type's name and its own, a function of a package the package's path and its name.
