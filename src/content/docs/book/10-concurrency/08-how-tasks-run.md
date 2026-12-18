---
title: "10.8. How tasks run"
description: "What the runtime does under the tasks: coroutines on a few threads, interrupting a task that never waits, timers, and what a time.After costs."
---
Here is what the runtime does under the tasks of a program:

- **Tasks are coroutines on a few threads.** A task that waits parks instead of holding a thread.
- **A task that never waits is interrupted** by a signal to its thread. The system saves its registers and puts them back where it resumes, so nothing is added to the program's code for it.
- **A timer is an entry in a timing wheel** that the workers themselves fire between tasks. No thread serves the timers, and the task a timer wakes runs on the thread that fired it.
- **Sockets**, in the [`net` package](/book/14-standard-library/13-net/), park the same way.

A `time.After` or `time.Tick` is an entry in a wheel, not a task, and holds a handle on its channel:

- An `After` drops the handle once it has fired.
- Either is taken out of its wheel the moment the program drops its own last handle, since no one could receive from it.

So a loop that waits in a `select`, with a `time.After` beside a case that wins, leaves nothing behind, as in Go since 1.23. A `Tick` stops when its channel is dropped.

A task is never lent a borrow: what it needs is moved into it. Structured concurrency, where a scope joins the tasks it spawned and so could lend them a borrow, is not in Snello today.
