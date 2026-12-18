---
title: "36.3. Stopping a child"
description: "Terminate asks the child to end, with SIGTERM, which a program may catch and answer; Kill ends it at once, with SIGKILL, which none can."
---
`Terminate` asks the child to end, with `SIGTERM`, which a program may catch and answer; `Kill` ends it at once, with `SIGKILL`, which none can. Both are nothing once the child has ended, and `Wait` then collects its end:

```snello ignore
child := exec.Command("server").Start()?
...
child.Terminate()?
fmt.Println(child.Wait()?)                   // signal: terminated
```

On Windows, which has no signal to send, `Terminate` is `Kill`: the child ends with the exit code 1.

**A dropped child is killed.** A `Child` owns the program it started. Dropping one that has not been waited for kills the child and collects its end, so no child is ever forgotten and no zombie is ever left; a child meant to run on after its handle goes is let go on purpose:

```snello ignore
child := exec.Command("daemon").Start()?
child.Detach()                               // the child runs on; the runtime collects its end when it comes
```

This is also what a deadline on a child means. `task.Within` ends a `Wait` as it ends any wait, with an `io.Error` of Kind `io.TimedOut`, the child still running; what to do with it is then written in the open:

```snello ignore
if task.Within(5 * time.Second, func() { child.Wait() }).IsNone() {
	child.Kill()?                            // or Terminate, or Detach
	child.Wait()?
}
```

Dropping the `Child` instead kills it the same. Go's `CommandContext` kills a child when its context ends; here the kill is the drop, and nothing more is written. A `Child` dropped inside the cancelled scope, where no wait can be made, is killed and left to the runtime to collect, as a detached child is.

A child's end belongs to the `Child`. A bound C library that waits for any child of the process, `wait` or `waitpid(-1, ...)`, can take it first: the `Wait` then fails with an `io.Error` of Kind `io.Other`, since how the child ended is lost, and the child is no zombie either way.
