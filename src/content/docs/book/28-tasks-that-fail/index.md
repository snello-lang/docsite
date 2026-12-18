---
title: "28. Tasks that fail"
description: "How a task's panic is contained by a handle: spawn as a value, Join, what a failed task leaves, task.Group, and starting a task again."
---
A panic is a bug: an index past the end of a slice, an `Expect` on a `None`, a lock asked for again by the task that holds it. A failure a program means is an `Err` or a `None`. A panic is one it did not mean, and there is no `panic` call to write.

[Dropping](/book/05-ownership/07-dropping/) says what a panic does in one task, and [How it runs](/book/10-concurrency/05-how-it-runs/) says what it does to the program: it ends it, with the message and exit status 2, whichever task it happened in. That is the right default, and a program that has not thought about failure gets it.

A server has thought about it. A bug in the task serving one request should not end the tasks serving the others, and the program wants to know that the task failed and why. This chapter is about the one construct for that, the handle on a task.

By the end of the chapter you can start a task for a handle and join it, say what a failed task leaves behind, gather the results of many tasks, wait for a group of tasks and cancel the rest when one fails, and start a failed task again. The full programs this chapter's samples come from are [handles.snello](https://github.com/snello-lang/snello/blob/main/examples/handles/handles.snello) and [group.snello](https://github.com/snello-lang/snello/blob/main/examples/group/group.snello), and the library is [task.snello](https://github.com/snello-lang/snello/blob/main/std/task/task.snello). [Snello for Go programmers](/book/b-snello-for-go-programmers/08-chapter-10-concurrency/) maps Go's `go` and `recover` onto this chapter.

The reasoning behind handles is in the design note [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md#a-handle-on-a-task).
