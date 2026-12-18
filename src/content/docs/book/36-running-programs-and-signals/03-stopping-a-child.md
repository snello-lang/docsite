---
title: "36.3. Stopping a child"
description: "How Terminate and Kill stop a child, why a dropped child is killed, how Detach lets one run on, and how a deadline applies to a Wait."
---
Two methods stop a child:

- `Terminate` asks the child to end, with `SIGTERM`, which a program may catch and answer.
- `Kill` ends it at once, with `SIGKILL`, which no program can catch.

Both do nothing once the child has ended. `Wait` then collects its end:

```snello no_run
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os/exec"
# )
#
# func run() Result<(), io.Error> {
child := exec.Command("server").Start()?
// ...
child.Terminate()?
fmt.Println(child.Wait()?)                   // signal: terminated
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

On Windows, which has no signal to send, `Terminate` is `Kill`: the child ends with the exit code 1.

## A dropped child is killed

A `Child` owns the program it started. Dropping a `Child` that has not been waited for kills the child and collects its end. So no child is ever forgotten, and no zombie is ever left.

A child meant to run on after its handle goes is let go on purpose, with `Detach`:

```snello no_run
# package main
#
# import (
# 	"io"
# 	"os/exec"
# )
#
# func run() Result<(), io.Error> {
child := exec.Command("daemon").Start()?
child.Detach()                               // the child runs on; the runtime collects its end when it comes
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

## A deadline on a child

`task.Within` ends a `Wait` as it ends any wait, with an `io.Error` of Kind `io.TimedOut`. The child is still running. What to do with it is then written in the open:

```snello
# package main
#
# import (
# 	"io"
# 	"os/exec"
# 	"task"
# 	"time"
# )
#
# func run() Result<(), io.Error> {
# 	child := exec.Command("sleep", "60").Start()?
if task.Within(5 * time.Second, func() { child.Wait() }).IsNone() {
	child.Kill()?                            // or Terminate, or Detach
	child.Wait()?
}
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

Dropping the `Child` instead kills it the same way. Go's `CommandContext` kills a child when its context ends; here the kill is the drop, and you write nothing more.

A `Child` dropped inside a cancelled scope, where no wait can be made, is killed and left to the runtime to collect, as a detached child is.

## A child's end belongs to its Child

A bound C library that waits for any child of the process, with `wait` or `waitpid(-1, ...)`, can take a child's end first. The `Wait` then fails with an `io.Error` of Kind `io.Other`, since how the child ended is lost. The child is no zombie either way.
