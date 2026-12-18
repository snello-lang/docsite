---
title: "30.7. Tasks"
description: "The tasks command lists every task of a debug build with its state, and the stack of each task that waits."
---
`tasks` lists every task of the program with its state, and the stack of each task that waits, in the form a panic's trace has:

```text
(lldb) tasks
task 1: running
task 2: parked
	wait at main.snello:26
```

- A running task's stack is its thread's, which the debugger's own backtrace shows: `thread backtrace all` in lldb, `thread apply all bt` in gdb.
- A task that has not started yet is listed with the function it will run.

`tasks` reads a list a debug build keeps of its tasks. A release build keeps none, so `tasks` lists nothing in a release build.
