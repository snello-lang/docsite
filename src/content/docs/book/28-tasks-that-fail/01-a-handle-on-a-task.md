---
title: "28.1. A handle on a task"
description: "spawn f(x) as a statement starts a task and gives nothing back."
---
`spawn f(x)` as a statement starts a task and gives nothing back. The same `spawn` written where a value is wanted starts the task under a mark and gives a handle on it:

```snello ignore
fine := spawn check([3]int{3, 4, 5}, 3)
match fine.Join() {
	Ok(total) => fmt.Println("checked", total),
	Err(p) => fmt.Println("check failed:", p.Message()),
}
```

The handle is a `task.Handle<T>`, `T` the type the call returns, `int` here; a call that returns nothing gives a `task.Handle<()>`. `Join` waits until the task has ended and returns a `Result<T, task.Panic>`: `Ok` with what the call returned, or `Err` with the panic that ended it, whose `Message()` lends the message the panic was raised with, `index out of range [3] with length 3` for a bug the runtime found, or the text a `panic` call was given. Nothing about `check` says how it was started: the same function runs under a statement, where its panic ends the program, and under a handle, where its panic is the `Err`. The choice is made at the spawn, once.

```snello ignore
broken := spawn check([3]int{1, 2, 3}, 4) // asks for a fourth reading of three
match broken.Join() {
	Ok(total) => fmt.Println("checked", total),
	Err(p) => fmt.Println("check failed:", p.Message()),
}
```

A panic is still a bug and `Result` is still how a failure is handled, as chapter 8 and chapter 17 say: a function that can fail returns an error, and a program does not write `panic` where it means `Err`. The handle is containment. It limits what a bug takes down to the task it is in, so that the program can report it, count it, and go on.
