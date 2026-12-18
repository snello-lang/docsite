---
title: "15.6. What the C side keeps to"
description: "The promises the C side of a package keeps that the compiler cannot check, and what a C call means for the task that makes it."
---
The compiler checks the types. The author keeps three promises the compiler cannot check:

1. **The C side keeps no view past the call.** The bytes belong to the caller, and may move or be freed when it returns.
2. **It calls nothing of the program back.** No Snello function has a symbol a library may rely on.
3. **A call holds the worker thread it runs on until it returns**, as a file read does. So a C function that waits on a device holds one of the program's workers while it waits. The runtime starts another worker beside it.

## Threads and signals

A task is never taken off its thread inside C, nor inside a function of the runtime the C calls. So what the C keeps by its thread, a lock, a buffer, `errno`, stays its thread's until it returns.

The runtime takes a task that computes too long off its thread with a signal, `SIGURG` on Linux and macOS. So a C call that waits may return `EINTR` where it did not before, as calls from Go have since Go 1.14. The system's own libraries, and a library that loops on `EINTR`, notice nothing. Windows uses no signal.

## Memory

Memory the C side takes for itself is its own to free. The debug build's tracker counts only what the program allocates.
