---
title: "33.2. A group cancelled"
description: "task.Group, chapter 28's, is a scope: the tasks added to it are cancelled together, by g.Cancel(), or by the first member to panic, so that the others stop."
---
`task.Group`, chapter 28's, is a scope: the tasks added to it are cancelled together, by `g.Cancel()`, or by the first member to panic, so that the others stop. A member added to a cancelled group starts cancelled, and a task a member starts is in the group too, whenever it was started: a cancel reaches the whole tree of work under the group.

```snello ignore
g := task.NewGroup()
g.Add(spawn serve(listener))
g.Add(spawn flush(queue.Clone()))
_ = <-shutdown
g.Cancel()                              // every wait in serve and flush ends
match g.Wait() {
	Ok(_)  => {},
	Err(p) => fmt.Println("a task failed:", p.Message()),
}
```

A function's work is under the scope it runs in: a group made inside a `Within` is under its deadline, and a `Within` inside a member of a group is cancelled with the group. The main task is in no scope, and nothing cancels it.
