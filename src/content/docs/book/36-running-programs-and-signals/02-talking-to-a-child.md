---
title: "36.2. Talking to a child"
description: "How Start gives a Child, how its piped streams are read and written, how Wait collects its end, and what a Status says."
---
`Start` runs the command and returns at once with a `Child`, the handle on the running program.

A stream the `Cmd` piped is a `Pipe` in the `Child`'s `Stdin`, `Stdout` or `Stderr`. Your program takes it out to use it:

- the child's input is an `io.Writer`;
- its output is an `io.Reader`.

So `bufio` and `io.Copy` work over them as over a file:

```snello
# package main
#
# import (
# 	"bufio"
# 	"fmt"
# 	"io"
# 	"os/exec"
# )
#
# func run() Result<(), io.Error> {
cmd := exec.Command("sort")
cmd.Stdin = exec.Piped
cmd.Stdout = exec.Piped
child := cmd.Start()?
input := take(mut child.Stdin).Expect("a piped input") // the Pipe, moved out of the Child
input.WriteString("pear\napple\nfig\n")?
_ = input                                              // dropped: the end of the child's input
output := take(mut child.Stdout).Expect("a piped output")
lines := bufio.NewScanner(mut output)
for lines.Scan() {
	fmt.Println(lines.Text())                          // apple, fig, pear
}

status := child.Wait()?
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

```text
apple
fig
pear
```

A read with nothing to read parks the task until the child writes. A write the child is slow to take parks it until there is room. The rest of the program runs meanwhile.

Dropping the input `Pipe` closes it, which is how the child learns its input has ended.

A `Pipe` moved into a task reads or writes there. That is how you read a child that writes much to both streams: one task for each, so that a full pipe on one never holds up the other. `Output` does exactly that.

`Wait` parks the task until the child has ended, and gives its `Status`. Asked again, it gives the same.

- It first closes the child's input, when the `Child` still holds that `Pipe`. So a child reading its input cannot wait for a program that waits for it.
- It reads nothing. A stream the command piped is your program's to read. A child blocked on a full pipe that no one reads is waited for forever.

A `Status` says how the child ended:

| Method | What it gives |
|---|---|
| `Success()` | whether the child exited with the code 0 |
| `Code()` | the exit code, or `None` for a child a signal ended |
| `Signal()` | the signal's number, or `None` for a child that exited |
| `String()` | `exit status 3` or `signal: killed` |

A write to a child that has closed its input, or ended, fails with an `io.Error` of Kind `io.BrokenPipe`. Its `Written()` says how much the child took.
