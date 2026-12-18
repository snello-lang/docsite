---
title: "28.3. A handle is a value"
description: "A handle is an owned value, and Join takes it: a task is joined once, by whoever holds the handle."
---
A handle is an owned value, and `Join` takes it: a task is joined once, by whoever holds the handle. It is `Send`, so it may be moved into another task and joined there, which is how a task of its own gathers a batch:

```snello ignore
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

batches := []task.Handle<Report>{
	spawn summarize(1, [3]int{3, 4, 5}, 3),
	spawn summarize(2, [3]int{1, 2, 3}, 4),
	spawn summarize(3, [3]int{7, 0, 0}, 1),
}
collector := spawn collect(batches)
```

A handle has no zero value, as a channel handle has none: one comes only from a spawn, and `var h task.Handle<int>` is refused. A handle dropped without a `Join` leaves its task running; the task's result is dropped when the task ends, by the task if the handle went first, with the handle otherwise. `_ = spawn work()` therefore starts a task and forgets it, as the statement does, with one difference: its panic is contained and printed, and ends nothing. A `Join` on a task that never ends waits forever, as a receive on a channel no one sends on does, and the deadlock report says so when nothing else can run.

A handle is a value, not a name for the task. Nothing is sent to a task through it and no task finds another by it: there is no address, no mailbox, no link and no kill. A task that should stop is told so the way chapter 10 tells one, over a channel it selects on. A group of tasks, waited for together and told of the first that failed, is the library type of the next section, written over handles.

A method call gives a handle as a function call does, `spawn c.Twice()` with the receiver moved in, and so does a spawned closure, `spawn func() int { return k + 1 }()`, which takes what it mentions with it as chapter 10 says. A handle may be passed to a generic function, `func join<T: Send>(h task.Handle<T>) Result<T, task.Panic>`, and a handle may be joined by a task that was itself started for a handle, `spawn join(spawn fails(2))`.
