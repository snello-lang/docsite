---
title: "28.4. A group of tasks"
description: "A function that starts several tasks and needs all of them has task.Group: it waits for them together, hears of the first that failed, and is the scope they…"
---
A function that starts several tasks and needs all of them has `task.Group`: it waits for them together, hears of the first that failed, and is the scope they are cancelled in together. `g.Add(h)` puts a task started for a handle in the group, with every task it starts; `g.Wait()` returns once every member has ended, `Ok` when each returned and `Err` with the first panic among them; and `g.Cancel()` cancels the members, as the first member to fail does, so that the others stop. Chapter 33 teaches cancellation whole. The samples are cut from [`examples/group/group.snello`](https://github.com/snello-lang/snello/blob/main/examples/group/group.snello).

```snello ignore
totals := make(chan (int, int), 3)
batches := task.NewGroup()
batches.Add(spawn summarize(1, [3]int{3, 4, 5}, 3, totals.Clone()))
batches.Add(spawn summarize(2, [3]int{1, 2, 3}, 2, totals.Clone()))
batches.Add(spawn summarize(3, [3]int{7, 0, 0}, 1, totals.Clone()))
match batches.Wait() {
	Ok(_) => fmt.Println("every batch reported,", len(totals), "totals"),
	Err(p) => fmt.Println("a batch failed:", p.Message()),
}
```

A member is a task of no result, a `task.Handle<()>`: the group is for the tasks a function runs for their effect, as a server's are, and a member with a value to give back sends it on a channel, as `summarize` sends its total. A `Result` a member computes is a value it already holds and reports as it likes; what a member cannot report itself is a panic, and that is what the group hears of.

The cancel is for the members that would otherwise run forever. A server that answers requests until told to stop needs no case for the stop: when the audit beside it fails, the group is cancelled, the server's receive returns `None` as if its channel had ended, it leaves its loop, and `Wait` returns with the audit's panic once both have ended. `task.Cancelled()` tells the server a cancel from the end of its requests:

```snello ignore
func serve(requests <-chan string, served chan<- int) {
	n := 0
	for r := range requests { // ends when cancelled: the program keeps the sending end
		fmt.Println("served", r)
		n += 1
		served <- n
	}

	if task.Cancelled() {
		fmt.Println("server stopping: another task failed")
	}
}

g := task.NewGroup()
g.Add(spawn serve(requests.Clone(), served.Clone()))
g.Add(spawn audit([3]int{1, 2, 3}, 4, served.Clone(), 2)) // asks for a fourth reading of three
match g.Wait() {
	Ok(_) => fmt.Println("every task returned"),
	Err(p) => fmt.Println("a task failed:", p.Message()),
}
```

The stop is asked for and never forced: a cancel ends the waits a member makes, a receive, a send, a `select`, a `Sleep`, a socket's `Read`, and a member that never waits and never asks `task.Cancelled()` is waited for. There is no kill, as a handle has none, so a member that ignores its cancellation and never ends is waited for forever, and the deadlock report says so when nothing else can run. `Wait` takes the group, so a group is waited for once, by the function that owns it; a group dropped without a `Wait` leaves its members running, as a handle dropped leaves its task. A group is that function's value and its members are that function's tasks: there is no tree of groups, and no group outlives the function that made it.
