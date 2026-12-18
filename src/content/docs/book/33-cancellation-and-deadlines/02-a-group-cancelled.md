---
title: "33.2. A group cancelled"
description: "A task.Group is a scope: its tasks, and every task they start, are cancelled together by Cancel or by the first member to panic."
---
A `task.Group`, which [A group of tasks](/book/28-tasks-that-fail/04-a-group-of-tasks/) introduces, is a scope. The tasks added to it are cancelled together, by `g.Cancel()` or by the first member to panic, so that the others stop.

- A member added to a cancelled group starts cancelled.
- A task a member starts is in the group too, whenever it was started.

So a cancel reaches the whole tree of work under the group:

```snello no_run title="group.snello"
# package main
#
# import (
# 	"fmt"
# 	"net"
# 	"task"
# )
#
# func serve(l net.Listener) {
# 	for {
# 		c := l.Accept() ?? return
# 		_ = c
# 	}
# }
#
# func flush(queue chan string) {
# 	for line := range queue {
# 		fmt.Println(line)
# 	}
# }
#
# func main() {
# 	listener := net.Listen("127.0.0.1", 8080).Expect("listen")
# 	queue := make(chan string, 16)
# 	shutdown := make(chan bool, 1)
g := task.NewGroup()
g.Add(spawn serve(listener))
g.Add(spawn flush(queue.Clone()))
_ = <-shutdown
g.Cancel()                              // every wait in serve and flush ends
match g.Wait() {
	Ok(_)  => {},
	Err(p) => fmt.Println("a task failed:", p.Message()),
}
# }
```

A function's work is under the scope it runs in:

- a group made inside a `Within` is under its deadline;
- a `Within` inside a member of a group is cancelled with the group.

The main task is in no scope, so no group or deadline cancels it. Only an interrupt does, which cancels every task, as [An interrupt is a cancel](/book/33-cancellation-and-deadlines/03-what-a-cancelled-call-does/#an-interrupt-is-a-cancel) says.
