---
title: "10.4. select: whichever is ready"
description: "select waits for the first of several channel operations that can proceed and runs that case; with a default, it does not wait."
---
`select` waits for the first of several channel operations that can proceed, and runs that case. With a `default`, it does not wait.

- A receive case binds the `T?` the receive yields.
- A send case sends.
- A bare `<-ch` discards what it receives.

When several cases are ready at once, one is chosen at random, so a busy channel cannot starve the others.

```snello ignore
select {
case got := <-tasks:                        // got is Task?; the task is moved out of the channel
	t := got ?? return                      // None: the channel has ended, no more work
	out <- Done{id: t.id, size: len(t.payload)}
case <-cancel.Done():
	return
}
```

A send case goes only when the send would not wait: when the channel has room, or, for an unbuffered channel, when a receiver is already waiting on it. The values of send cases are evaluated on entry. The value of a case that was not chosen is dropped.

A task's waits can also be ended from outside, by a deadline on the function's work or a cancel of the group it runs in, with no case written for it in any `select`. [Cancellation and deadlines](/book/33-cancellation-and-deadlines/) shows how.
