---
title: "33.3. What a cancelled call does"
description: "A cancel lands where a task waits, and each call says it in the form it already has for \"nothing more will come\", so that no call gains a parameter or a…"
---
A cancel lands where a task waits, and each call says it in the form it already has for "nothing more will come", so that no call gains a parameter or a second result type:

| The call | Cancelled while it waits, or called once cancelled |
|---|---|
| A library call returning `Result`: `Read`, `Write`, `Accept`, `Dial`, `LookupHost`, a child's `Wait` and its pipes' `Read` and `Write`, and what is built on them, `io.Copy`, `bufio` | `Err` of an `io.Error` of Kind `io.Cancelled`, or of Kind `io.TimedOut` when a deadline passed, the Kind a socket's own deadline gives; a `Write` reports the bytes it had written; a child runs on until its handle is dropped, which kills it, or `Detach` lets it go (chapter 36) |
| A receive, `<-ch`, `for range ch` | `None`, as from a channel that has ended: the loop ends |
| A send, `ch <- v` | drops the value and goes on, as a send with no receiver left does |
| `select` | one case is taken as if its channel had ended: a receive case with `None`, a send case dropping its value; a `select` with `default` does not wait and is not affected |
| `time.Sleep` | returns at once |
| `sync`'s `Cond.Wait` and `WaitWhile`, `Barrier.Wait`, `Semaphore.Acquire` | `false` from the first two, with the lock taken again; `None` from the others, an arrival at a barrier withdrawn and nothing acquired |
| `h.Join()`, `g.Wait()`, `wg.Wait()`, a lock's `Lock`, `Lazy.Get` | not affected, below |

A call that need not wait does not look: a send to a channel with room, a receive of a value already there, a `Read` of bytes the system has buffered. A loop that drains a full channel drains it. A file's `Read` is cancelled where it waits for another program: on Linux and macOS a pipe's, a terminal's and standard input's, so that an interrupt ends a program waiting for its input at once. A read of a regular file waits for the disk, which answers, and runs to its end, as every file's read does on Windows.

**`task.Cancelled()`** reports whether the running task's work is cancelled, by a `Cancel`, a panic in its group, or a deadline passed. A task whose receive gave `None` asks it to tell a cancel from the end of its channel, and a task that computes without waiting asks it between rounds, since a cancel lands only where a task waits:

```snello ignore
for r := range requests {           // None once cancelled: the loop ends
	serve(r)
}

if task.Cancelled() {
	fmt.Println("server stopping")
}
```

There is no channel to select on for the cancel: every wait already wakes, so a `select` needs no case for it.

**An interrupt is a cancel.** A program that asks for no signal is cancelled by the terminal's Ctrl-C or a `kill` exactly as this chapter says, every wait of every task returning and `main`'s drops running, and then ends by the signal; chapter 36 has it, with `signal.Notify` for a program that answers the signal itself.
