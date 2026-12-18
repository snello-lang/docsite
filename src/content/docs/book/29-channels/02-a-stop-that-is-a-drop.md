---
title: "29.2. A stop that is a drop"
description: "How to stop tasks by dropping the one sending handle of a stop channel they select on, so a stop can be given only once and from the right side."
---
A task that should stop when told selects on a channel it never receives a value from, as the worker in [select: whichever is ready](/book/10-concurrency/04-select-whichever-is-ready/) does. What it waits for is the end. Under this chapter's rule the stop is not a call: whoever holds the sending end of that channel stops the tasks by letting it go.

```snello
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
func worker(jobs <-chan int, stop <-chan (), counts chan<- int) {
	count := 0
	for {
		select {
		case got := <-jobs:
			count += got ?? break
		case <-stop:
			break
		}
	}

	counts <- count
}
#
# func main() {

jobs := make(chan int, 4)
stop := make(chan ())
counts := make(chan int, 2)
for i := 0; i < 2; i++ {
	spawn worker(jobs.Clone(), stop.Clone(), counts.Clone())
}

var jobsIn chan<- int = jobs // main keeps the sending end of jobs alone
jobsIn <- 10
jobsIn <- 20
# 	time.Sleep(10 * time.Millisecond)
_ = stop                     // the one sending end: both workers see the end
# 	served := (<-counts).Expect("a count") + (<-counts).Expect("a count")
# 	fmt.Println("both workers stopped, having served", served)
# }
```

```text
both workers stopped, having served 30
```

Each worker was given `stop.Clone()` where a `<-chan ()` is wanted, so the workers hold receiving ends only, and `main`'s `stop` is the one sending handle. `_ = stop` drops it, and every worker's `select` wakes with the end.

- **A second stop cannot be written:** there is nothing left to drop.
- **A stop from the wrong side cannot be written either:** a task holding a `<-chan ()` has no sending end to give up.

A program where several tasks may cancel keeps its one sending handle under a lock, so that the first task to cancel drops it and the others find it gone. The task group of [Tasks that fail](/book/28-tasks-that-fail/04-a-group-of-tasks/) does the same for its `Done`.
