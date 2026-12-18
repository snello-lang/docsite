---
title: "36.5. An interrupt is a cancel"
description: "How Interrupt or Terminate cancels a program that asks for no signal, so its waits return, its drops run and it ends by the signal."
---
A program that asks for no signal is stopped by `Interrupt` or `Terminate` the way `task.Within` stops a function's work:

1. Every wait of every task returns, as the table in [What a cancelled call does](/book/33-cancellation-and-deadlines/03-what-a-cancelled-call-does/) says: a receive with `None`, a read with an `io.Error` of Kind `io.Cancelled`, a sleep at once.
2. `task.Cancelled()` answers `true`.
3. `main` returns, and its drops run, with those of every task that ended before it.
4. The program then ends by the signal itself. A shell sees what it sees of any program the signal ended: the status `130` after Ctrl-C, and `143` after a `kill`.

```snello no_run
# package main
#
# import (
# 	"fmt"
# 	"os"
# 	"task"
# 	"time"
# )
#
# func feed(jobs chan<- int) {
# 	time.Sleep(time.Hour)
# }
#
# func work(log ref os.File, job int) {
# }
#
func main() {
# 	jobs := make(chan int)
# 	spawn feed(jobs.Clone())
	log := os.Create("run.log").Expect("create run.log") // closed by its drop as main returns, interrupted or not
	for job := range jobs {                              // None once interrupted: the loop ends
		work(ref log, job)
	}

	if task.Cancelled() {
		fmt.Println("interrupted")
	}
}
```

Go exits at once on either signal, with nothing deferred run, and a C program dies where it stands. Here a program written to stop on its deadline stops on Ctrl-C the same way, with nothing added.

A cancel reaches a wait and nothing else, as [What is waited for, and what is never forced](/book/33-cancellation-and-deadlines/04-what-is-waited-for-and-what-is-never-forced/) says. These are not ended by it, and a `main` in one of them does not return:

- a task computing;
- a read of a regular file;
- a lock;
- `Join`, or a group's `Wait`, on a task that computes.

The second interrupt ends the program at once, which is what a user who presses Ctrl-C twice means. A program that must stop a computing task on an interrupt asks `task.Cancelled()` between rounds, as it does under a deadline.

On Windows:

- `Interrupt` is Ctrl-C or Ctrl-Break.
- `Terminate` is the console's close, the logoff or the shutdown. The system then ends the program within the seconds it allows.
- A program cancelled by an interrupt ends with the exit code Windows gives a program that Ctrl-C ended.
