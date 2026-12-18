---
title: "10. Concurrency: spawn, channels, select"
description: "How to start tasks with spawn, pass values between them on channels, wait with select and share state with sync, with no data race possible."
---
A task is a function running on its own, started with `spawn`. Tasks talk through channels. That much is familiar. What Snello adds is one rule about the values that pass between tasks, and the compiler enforces it. Two tasks can never reach one value at the same time, so the bug that a race detector hunts at run time cannot be written.

Tasks run on one worker thread per core. A task that waits on a channel, a lock or a socket parks instead of holding a thread.

This chapter gives the rule and what the compiler checks, shows `spawn`, channels and `select`, explains how tasks run, and shows how to share state between tasks with the `sync` package and package variables.
