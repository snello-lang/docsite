---
title: "33.4. What is waited for, and what is never forced"
description: "Why Join, a group's Wait, a WaitGroup's Wait and locks are not cancelled, and why a cancel is asked for and never forced."
---
## What is waited for

`Join`, a group's `Wait` and a `WaitGroup`'s `Wait` are not cancelled. They wait for tasks that are cancelled with the waiter, since a task inherits its scope, and they return once those tasks have stopped, with their results. Returning sooner would leave tasks running with no one to wait for them.

A lock is held for a few instructions and is not a place to stop. A `Lazy`'s first `Get` is a lock held while its value is made.

## What is never forced

A cancel is asked for and never forced. There is no kill, and a handle has none: a task stopped at an arbitrary instruction would leave a lock's value half changed and its owned values not dropped.

A task that never waits and never asks `task.Cancelled()` runs to its end, and whatever waits for it waits that long:

- `Within` returns `None` when its body returns;
- the deadlock report still names a task that waits on nothing that can come.

A task that must outlive its scope is not started in it. Send the work on a channel to a task started outside, as a server sends a log line to its writer.
