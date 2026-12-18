---
title: "36.1. Running a program"
description: "How exec.Command names a program, how Output and Run run it, how the program is found, and the settings a Cmd holds."
---
`exec.Command` names a program and its arguments. `Output` runs it, collects what it printed on both streams, and waits for it to end:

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
out := exec.Command("git", "rev-parse", "HEAD").Output()?
fmt.Printf("%s", string(out.Stdout))
if !out.Status.Success() {
	fmt.Println("git:", out.Status, string(out.Stderr))
}
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

The program is found this way:

- A name with no path separator is looked up on `PATH`, as a shell looks it up.
- A name with a separator is taken as written.

`Run` runs the program without collecting anything. The child shares this program's terminal, and `Run` gives how it ended.

A child that ends with a code other than 0 is not a failure. `Status` says what happened, and your program decides. The failure is a program that cannot be started. When nothing runs by that name, it is an `io.Error` of Kind `io.NotExist`: `exec nosuch: executable file not found in $PATH`.

A `Cmd` is a struct of settings with defaults, which you set before `Start`:

```snello
# package main
#
# import "os/exec"
#
# func main() {
cmd := exec.Command("make", "test")
cmd.Dir = "/src/app".Clone()                  // where the child starts; this program's directory by default
cmd.Env = Some([]string{"CI=1".Clone()})      // the whole environment; None, the default, is this program's
cmd.Stdout = exec.Piped                       // where each stream goes: Inherit, Piped or Null
# }
```

Each standard stream of the child goes where its field says:

| Setting | Where the stream goes |
|---|---|
| `Inherit`, the default | this program's own stream, so the child writes to the same terminal or file |
| `Null` | the null device |
| `Piped` | this program, as a `Pipe` the `Child` holds |
