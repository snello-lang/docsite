---
title: "28.4. A group of tasks"
description: "task.Group waits for several tasks together, hears of the first that failed, and cancels the others, such as a server, when one fails."
---
A function that starts several tasks and needs all of them has `task.Group`. It waits for them together, hears of the first that failed, and is the scope they are cancelled in together:

- `g.Add(h)` puts a task started for a handle in the group, with every task it starts.
- `g.Wait()` returns once every member has ended: `Ok` when each returned, and `Err` with the first panic among them.
- `g.Cancel()` cancels the members, as the first member to fail does, so that the others stop.

[Cancellation and deadlines](/book/33-cancellation-and-deadlines/) teaches cancellation whole.

```snello
# package main
#
# import (
# 	"fmt"
# 	"task"
# )
#
# // summarize adds up the first want readings of a batch and reports the
# // total: a member of a group, run for its effect.
# func summarize(batch int, readings [3]int, want int, totals chan<- (int, int)) {
# 	total := 0
# 	for i := 0; i < want; i++ {
# 		total += readings[i]
# 	}
#
# 	totals <- (batch, total)
# }
#
# func main() {
totals := make(chan (int, int), 3)
batches := task.NewGroup()
batches.Add(spawn summarize(1, [3]int{3, 4, 5}, 3, totals.Clone()))
batches.Add(spawn summarize(2, [3]int{1, 2, 3}, 2, totals.Clone()))
batches.Add(spawn summarize(3, [3]int{7, 0, 0}, 1, totals.Clone()))
match batches.Wait() {
	Ok(_) => fmt.Println("every batch reported,", len(totals), "totals"),
	Err(p) => fmt.Println("a batch failed:", p.Message()),
}
# }
```

```text
every batch reported, 3 totals
```

A member is a task of no result, a `task.Handle<()>`. The group is for the tasks a function runs for their effect, as a server's are. A member with a value to give back sends it on a channel, as `summarize` sends its total.

A `Result` a member computes is a value it already holds and reports as it likes. What a member cannot report itself is a panic, and that is what the group hears of.

The cancel is for the members that would otherwise run forever. A server that answers requests until told to stop needs no case for the stop. When the audit beside it fails:

1. the group is cancelled;
2. the server's receive returns `None`, as if its channel had ended, and the server leaves its loop;
3. `Wait` returns with the audit's panic once both have ended.

`task.Cancelled()` tells the server a cancel from the end of its requests:

```snello
# package main
#
# import (
# 	"fmt"
# 	"task"
# )
#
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
#
# // audit checks a batch once the server has served count requests, and
# // prints its total; a batch that asks for a reading it does not have
# // is the bug.
# func audit(readings [3]int, want int, served <-chan int, count int) {
# 	for { // each receive waits for the server's next count
# 		if (<-served).Expect("a count") >= count {
# 			break
# 		}
# 	}
#
# 	total := 0
# 	for i := 0; i < want; i++ {
# 		total += readings[i]
# 	}
#
# 	fmt.Println("audited", total)
# }
#
# func main() {
# 	requests := make(chan string, 2)
# 	requests <- "ping".Clone()
# 	requests <- "status".Clone()
# 	served := make(chan int, 2)

g := task.NewGroup()
g.Add(spawn serve(requests.Clone(), served.Clone()))
g.Add(spawn audit([3]int{1, 2, 3}, 4, served.Clone(), 2)) // asks for a fourth reading of three
match g.Wait() {
	Ok(_) => fmt.Println("every task returned"),
	Err(p) => fmt.Println("a task failed:", p.Message()),
}
# }
```

```text
served ping
served status
server stopping: another task failed
a task failed: index out of range [3] with length 3
panic: index out of range [3] with length 3
	audit at main.snello:33
```

The stop is asked for and never forced:

- A cancel ends the waits a member makes: a receive, a send, a `select`, a `Sleep`, a socket's `Read`.
- A member that never waits and never asks `task.Cancelled()` is waited for.
- There is no kill, as a handle has none. A member that ignores its cancellation and never ends is waited for forever, and the deadlock report says so when nothing else can run.

`Wait` takes the group, so a group is waited for once, by the function that owns it. A group dropped without a `Wait` leaves its members running, as a dropped handle leaves its task.

A group is that function's value, and its members are that function's tasks. There is no tree of groups, and no group outlives the function that made it.
