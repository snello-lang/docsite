---
title: "10.1. The rule"
description: "A value crossing from one task to another is moved, immutable, or atomically shared: the three crossings, and how channel handles are owned."
---
A value crossing from one task to another is **moved, immutable, or atomically shared**. Nothing else crosses. There are three crossings:

- `spawn f(x)`, or `spawn func() { ... }()`, for the arguments and the variables the closure mentions;
- `ch <- v`, for the value sent;
- `<-ch`, for the value received.

Each is a move, as [Moving](/book/05-ownership/02-moving/) describes a move:

- After `ch <- job`, `job` is gone from the sender. The receiver that does `j := <-ch` owns `j`, and drops it when it goes out of scope, there and then.
- A closure given to `spawn` owns every variable it mentions, so the function that spawned it cannot use them afterwards.
- A borrow, `ref T` or `mut T`, never crosses. It points into a frame of the task that made it, and the new task has frames of its own.

A channel handle is owned too. The channel is one shared object that synchronizes itself. A handle on it is a small value, moved like any other, and `ch.Clone()` gives another handle on the same channel. Each task that sends or receives takes a handle of its own. So a pipeline is a matter of handing a clone of `out` to each worker.

```snello title="produce.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Job {
# 	id int
# 	text string
# }
#
func produce(n int) <-chan Job {
	out := make(chan Job)
	w := out.Clone()                            // a handle for the task
	spawn func() {                              // `w` is moved into the task, and dropped when the task ends: the channel ends with it
		for i := 0; i < n; i++ {
			job := Job{id: i, text: "..."}
			w <- job                         // job is moved into the channel
		}
	}()
	return out                                  // moved where a <-chan Job is wanted: a receiving handle from here on
}
#
# func main() {
# 	for job := range produce(3) {
# 		fmt.Println(job.id, job.text)
# 	}
# }
```
