---
title: "36.2. Talking to a child"
description: "Start runs the command and returns at once with a Child, the handle on the running program."
---
`Start` runs the command and returns at once with a `Child`, the handle on the running program. A stream the `Cmd` piped is a `Pipe` in the `Child`'s `Stdin`, `Stdout` or `Stderr`, which the program takes out to use: an `io.Writer` for the child's input, an `io.Reader` for its output, so `bufio` and `io.Copy` work over them as over a file:

```snello ignore
cmd := exec.Command("sort")
cmd.Stdin = exec.Piped
cmd.Stdout = exec.Piped
child := cmd.Start()?
input := take(mut child.Stdin)?             // the Pipe, moved out of the Child
input.WriteString("pear\napple\nfig\n")?
_ = input                                    // dropped: the end of the child's input
output := take(mut child.Stdout)?
lines := bufio.NewScanner(mut output)
for lines.Scan() {
	fmt.Println(lines.Text())                // apple, fig, pear
}

status := child.Wait()?
```

A read with nothing to read parks the task until the child writes, and a write the child is slow to take parks it until there is room: the rest of the program runs meanwhile. Dropping the input `Pipe` closes it, which is how the child learns its input has ended. A `Pipe` moved into a task reads or writes there, which is how a child that writes much to both streams is read: one task for each, so that a full pipe on one never holds the other. `Output` does exactly that.

`Wait` parks the task until the child has ended and gives its `Status`; asked again, it gives the same. It closes the child's input first when the `Child` still holds that `Pipe`, so that a child reading its input cannot wait for a program that waits for it. `Wait` reads nothing: a stream the command piped is the program's to read, and a child blocked on a full pipe no one reads is waited for for ever.

A `Status` is how the child ended: `Success()`, `Code()`, the exit code or `None` for a child a signal ended, `Signal()`, the signal's number or `None` for one that exited, and `String()`, `exit status 3` or `signal: killed`. A write to a child that has closed its input, or ended, fails with an `io.Error` of Kind `io.BrokenPipe`, whose `Written()` says how much the child took.
