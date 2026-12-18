---
title: "36.5. An interrupt is a cancel"
description: "A program that asks for no signal is stopped by Interrupt or Terminate the way task.Within stops a function's work: every wait of every task returns as…"
---
A program that asks for no signal is stopped by `Interrupt` or `Terminate` the way `task.Within` stops a function's work: every wait of every task returns as chapter 33's table says, a receive with `None`, a read with an `io.Error` of Kind `io.Cancelled`, a sleep at once; `task.Cancelled()` answers `true`; `main` returns, and its drops run, with those of every task that ended before it; and the program then ends by the signal itself, so that a shell sees what it sees of any program the signal ended, the status `130` after Ctrl-C and `143` after a `kill`:

```snello ignore
func main() {
	log := os.Create("run.log")?             // closed by its drop as main returns, interrupted or not
	for job := range jobs {                  // None once interrupted: the loop ends
		work(ref log, job)
	}

	if task.Cancelled() {
		fmt.Println("interrupted")
	}
}
```

Go exits at once on either signal with nothing deferred run, and a C program dies where it stands; here a program that was written to stop on its deadline stops on Ctrl-C the same way, with nothing added.

A cancel reaches a wait and nothing else, as chapter 33 says: a task computing, a read of a file or the terminal, a lock, and `Join` or a group's `Wait` on a task that computes are not ended by it, and a `main` in one of them does not return. The second interrupt ends the program at once, which is what a user who presses Ctrl-C twice means; a program that must stop a computing task on an interrupt asks `task.Cancelled()` between rounds, as it does under a deadline.

On Windows, `Interrupt` is Ctrl-C or Ctrl-Break, and `Terminate` the console's close, the logoff or the shutdown, after which the system ends the program within the seconds it allows; a program cancelled by an interrupt ends with the exit code Windows gives a program Ctrl-C ended.
