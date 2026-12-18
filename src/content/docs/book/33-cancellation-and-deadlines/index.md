---
title: "33. Cancellation and deadlines"
description: "How a deadline or a cancel reaches every call a task makes that waits, and every task it starts, with nothing passed and no signature changed."
---
A program that talks to the world waits: for a connection, for bytes, for a value on a channel, for a timer. Sooner or later it wants a wait to end for a reason of its own:

- the request has taken too long;
- the server is shutting down;
- another task has failed.

The question is how that reason reaches the wait. Go answers it with `context.Context`, a value handed by hand to every function that may block. Snello attaches the answer to the task instead: a deadline or a cancel reaches every call the task makes that waits, and every task it starts, with nothing passed and no signature changed.

This chapter shows how to give a function's work a deadline, how to cancel a group of tasks, what each kind of call does when it is cancelled, and what is never cancelled. Its last section maps Go's `context` onto Snello. The library is [`task.snello`](https://github.com/snello-lang/snello/blob/main/std/task/task.snello).

The reasoning behind cancellation is in the section "Cancellation and deadlines" of the design note [Tasks and channels: the runtime](https://github.com/snello-lang/snello/blob/main/_docs/design/06-tasks-and-channels.md).
