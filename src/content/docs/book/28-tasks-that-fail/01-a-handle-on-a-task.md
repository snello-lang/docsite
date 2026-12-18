---
title: "28.1. A handle on a task"
description: "spawn written as a value starts a task and gives a task.Handle; Join waits for it and returns its result or the panic that ended it."
---
`spawn f(x)` as a statement starts a task and gives nothing back. The same `spawn` written where a value is wanted starts the task and gives a handle on it:

```snello
# package main
#
# import "fmt"
#
# // An Audit says, when it is dropped, how far its task got: a task that
# // fails drops what it made on its way out, as one that returns does.
# struct Audit impl Drop {
# 	step int
# }
#
# func (a mut Audit) Drop() { fmt.Println("audit: reached step", a.step) }
#
# // check adds up the first want readings under an audit; a batch that
# // asks for a reading it does not have is the bug a handle contains.
# func check(readings [3]int, want int) int {
# 	audit := Audit{step: 0}
# 	total := 0
# 	for i := 0; i < want; i++ {
# 		total += readings[i]
# 		audit.step = i + 1
# 	}
#
# 	return total
# }
#
# func main() {
fine := spawn check([3]int{3, 4, 5}, 3)
match fine.Join() {
	Ok(total) => fmt.Println("checked", total),
	Err(p) => fmt.Println("check failed:", p.Message()),
}
# }
```

```text
audit: reached step 3
checked 12
```

The handle is a `task.Handle<T>`, `T` the type the call returns, `int` here. A call that returns nothing gives a `task.Handle<()>`.

`Join` waits until the task has ended and returns a `Result<T, task.Panic>`:

- `Ok` with what the call returned;
- or `Err` with the panic that ended it. Its `Message()` lends the message the panic was raised with, such as `index out of range [3] with length 3` for a bug the runtime found.

Nothing about `check` says how it was started. The same function runs under a statement, where its panic ends the program, and under a handle, where its panic is the `Err`. The choice is made at the spawn, once:

```snello
# package main
#
# import "fmt"
#
# // An Audit says, when it is dropped, how far its task got: a task that
# // fails drops what it made on its way out, as one that returns does.
# struct Audit impl Drop {
# 	step int
# }
#
# func (a mut Audit) Drop() { fmt.Println("audit: reached step", a.step) }
#
# // check adds up the first want readings under an audit; a batch that
# // asks for a reading it does not have is the bug a handle contains.
# func check(readings [3]int, want int) int {
# 	audit := Audit{step: 0}
# 	total := 0
# 	for i := 0; i < want; i++ {
# 		total += readings[i]
# 		audit.step = i + 1
# 	}
#
# 	return total
# }
#
# func main() {
broken := spawn check([3]int{1, 2, 3}, 4) // asks for a fourth reading of three
match broken.Join() {
	Ok(total) => fmt.Println("checked", total),
	Err(p) => fmt.Println("check failed:", p.Message()),
}
# }
```

```text
audit: reached step 3
check failed: index out of range [3] with length 3
panic: index out of range [3] with length 3
	check at main.snello:19
```

A panic is still a bug, and `Result` is still how a failure is handled, as [Option, Result, ? and ??](/book/08-option-result/) and [Errors](/book/17-errors/) say. A function that can fail returns an error.

The handle is containment. It limits what a bug takes down to the task it is in, so that the program can report it, count it, and go on.
