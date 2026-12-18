---
title: "33.4. What is waited for, and what is never forced"
description: "Join, a group's Wait and a WaitGroup's Wait are not cancelled."
---
`Join`, a group's `Wait` and a `WaitGroup`'s `Wait` are not cancelled. They wait for tasks that are cancelled with the waiter, since a task inherits its scope, and return once those tasks have stopped, with their results: returning sooner would leave tasks running with no one to wait for them. A lock is held for a few instructions and is not a place to stop, and a `Lazy`'s first `Get` is a lock held while its value is made.

A cancel is asked for and never forced. There is no kill, as a handle has none: a task stopped at an arbitrary instruction would leave a lock's value half changed and its owned values undropped. A task that never waits and never asks `task.Cancelled()` runs to its end, and what waits for it waits that long; `Within` returns `None` when its body returns, and the deadlock report still names a task that waits on nothing that can come.

A task that must outlive its scope is not started in it: the work is sent on a channel to a task started outside, as a server sends a log line to its writer.
