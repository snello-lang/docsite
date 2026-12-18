---
title: "28.3. A handle is a value"
description: "A task.Handle is an owned, Send value: moved into another task, joined once, never zero, and not an address for the task it names."
---
A handle is an owned value, and `Join` takes it: a task is joined once, by whoever holds the handle. It is `Send`, so it may be moved into another task and joined there. That is how a task of its own gathers a batch:

```snello
# package main
#
# import (
# 	"fmt"
# 	"task"
# )
#
# // A Report is what a task computes for one batch of readings.
# struct Report {
# 	batch int
# 	total int
# }
#
# // summarize is check for a numbered batch, run many at once.
# func summarize(batch int, readings [3]int, want int) Report {
# 	total := 0
# 	for i := 0; i < want; i++ {
# 		total += readings[i]
# 	}
#
# 	return Report{batch: batch, total: total}
# }
#
func collect(batches []task.Handle<Report>) int {
	failed := 0
	for _, h := range batches {
		match h.Join() {
			Ok(r) => fmt.Println("batch", r.batch, "total", r.total),
			Err(p) => {
				failed += 1
				fmt.Println("a batch failed:", p.Message())
			},
		}
	}

	return failed
}
# func main() {

batches := []task.Handle<Report>{
	spawn summarize(1, [3]int{3, 4, 5}, 3),
	spawn summarize(2, [3]int{1, 2, 3}, 4),
	spawn summarize(3, [3]int{7, 0, 0}, 1),
}
collector := spawn collect(batches)
# 	match collector.Join() {
# 		Ok(n) => fmt.Println(n, "batch failed, and the program went on"),
# 		Err(p) => fmt.Println("the collector failed:", p.Message()),
# 	}
# }
```

It prints the batches, then the report of the batch that failed, with its stack:

```text
batch 1 total 12
a batch failed: index out of range [3] with length 3
batch 3 total 7
1 batch failed, and the program went on
panic: index out of range [3] with length 3
	summarize at main.snello:18
```

A handle has no zero value, as a channel handle has none. One comes only from a spawn, and `var h task.Handle<int>` is refused.

A handle dropped without a `Join` leaves its task running. The task's result is dropped when the task ends: by the task, if the handle went first, and with the handle otherwise. So `_ = spawn work()` starts a task and forgets it, as the statement does, with one difference: its panic is contained and printed, and ends nothing.

A `Join` on a task that never ends waits forever, as a receive on a channel no one sends on does. The deadlock report says so when nothing else can run.

A handle is a value, not a name for the task. Nothing is sent to a task through it, and no task finds another by it: there is no address, no mailbox, no link and no kill. A task that should stop is told so the way [select: whichever is ready](/book/10-concurrency/04-select-whichever-is-ready/) tells one, over a channel it selects on. A group of tasks, waited for together and told of the first that failed, is the library type of [the next section](/book/28-tasks-that-fail/04-a-group-of-tasks/), written over handles.

A handle comes from more than a function call:

- A method call gives one, `spawn c.Twice()`, with the receiver moved in.
- So does a spawned closure, `spawn func() int { return k + 1 }()`, which takes what it mentions with it ([What the compiler checks](/book/10-concurrency/03-what-the-compiler-checks/)).
- A handle may be passed to a generic function, `func join<T: Send>(h task.Handle<T>) Result<T, task.Panic>`.
- A handle may be joined by a task that was itself started for a handle, `spawn join(spawn fails(2))`.
