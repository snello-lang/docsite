---
title: "33.3. What a cancelled call does"
description: "What each kind of call that waits does when it is cancelled, how a task asks whether it is cancelled, and why an interrupt is a cancel."
---
A cancel lands where a task waits. Each call says it in the form it already has for "nothing more will come", so no call gains a parameter or a second result type:

| The call | Cancelled while it waits, or called once cancelled |
|---|---|
| A library call returning `Result`: `Read`, `Write`, `Accept`, `Dial`, `LookupHost`, a child's `Wait` and its pipes' `Read` and `Write`, and what is built on them, `io.Copy`, `bufio` | `Err` of an `io.Error` of Kind `io.Cancelled`, or of Kind `io.TimedOut` when a deadline passed, the Kind a socket's own deadline gives; a `Write` reports the bytes it had written; a child runs on until its handle is dropped, which kills it, or `Detach` lets it go, as [Stopping a child](/book/36-running-programs-and-signals/03-stopping-a-child/) shows |
| A receive, `<-ch`, `for range ch` | `None`, as from a channel that has ended: the loop ends |
| A send, `ch <- v` | drops the value and goes on, as a send with no receiver left does |
| `select` | one case is taken as if its channel had ended: a receive case with `None`, a send case dropping its value; a `select` with `default` does not wait and is not affected |
| `time.Sleep` | returns at once |
| `sync`'s `Cond.Wait` and `WaitWhile`, `Barrier.Wait`, `Semaphore.Acquire` | `false` from the first two, with the lock taken again; `None` from the others, an arrival at a barrier withdrawn and nothing acquired |
| `h.Join()`, `g.Wait()`, `wg.Wait()`, a lock's `Lock`, `Lazy.Get` | not affected, as [What is waited for, and what is never forced](/book/33-cancellation-and-deadlines/04-what-is-waited-for-and-what-is-never-forced/) says |

A call that need not wait does not look for a cancel: a send to a channel with room, a receive of a value already there, a `Read` of bytes the system has buffered. A loop that drains a full channel drains it.

A file's `Read` is cancelled where it waits for another program. On Linux and macOS that is a pipe's, a terminal's and standard input's, so an interrupt ends a program waiting for its input at once. A read of a regular file waits for the disk, which answers, and runs to its end, as every file's read does on Windows.

## Asking whether the task is cancelled

`task.Cancelled()` reports whether the running task's work is cancelled: by a `Cancel`, a panic in its group, or a deadline passed. A task asks it:

- after a receive gave `None`, to tell a cancel from the end of its channel;
- between rounds, if it computes without waiting, since a cancel lands only where a task waits.

```snello title="cancelled.snello"
# package main
#
# import (
# 	"fmt"
# 	"task"
# )
#
# func serve(r int) {
# 	fmt.Println("request", r)
# }
#
# func server(requests chan int) {
for r := range requests {           // None once cancelled: the loop ends
	serve(r)
}

if task.Cancelled() {
	fmt.Println("server stopping")
}
# }
#
# func main() {
# 	requests := make(chan int, 4)
# 	g := task.NewGroup()
# 	g.Add(spawn server(requests.Clone()))
# 	requests <- 1
# 	requests <- 2
# 	g.Cancel()
# 	_ = g.Wait()
# }
```

```text
request 1
request 2
server stopping
```

There is no channel to select on for the cancel. Every wait already wakes, so a `select` needs no case for it.

## An interrupt is a cancel

A program that asks for no signal is cancelled by the terminal's Ctrl-C or by `kill` exactly as this chapter says: every wait of every task returns, and `main`'s drops run. Then the program ends by the signal. [An interrupt is a cancel](/book/36-running-programs-and-signals/05-an-interrupt-is-a-cancel/) has the details, and [Catching a signal](/book/36-running-programs-and-signals/04-catching-a-signal/) shows `signal.Notify`, for a program that answers the signal itself.
