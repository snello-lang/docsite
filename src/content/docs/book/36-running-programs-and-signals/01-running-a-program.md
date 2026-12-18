---
title: "36.1. Running a program"
description: "exec.Command names a program and its arguments; Output runs it, collects what it printed on both streams, and waits for it to end:"
---
`exec.Command` names a program and its arguments; `Output` runs it, collects what it printed on both streams, and waits for it to end:

```snello ignore
out := exec.Command("git", "rev-parse", "HEAD").Output()?
fmt.Print(string(out.Stdout))
if !out.Status.Success() {
	fmt.Println("git:", out.Status, string(out.Stderr))
}
```

The program is looked up on `PATH` when its name holds no path separator, as a shell looks it up, and taken as written otherwise. `Run` runs it without collecting anything, the child sharing this program's terminal, and gives how it ended. A child that ends with another code than 0 is not a failure: `Status` says what happened, and the program decides. The failure is a program that cannot be started, an `io.Error` of Kind `io.NotExist` when nothing runs by that name: `exec nosuch: executable file not found in $PATH`.

A `Cmd` is a struct of settings with defaults, set before `Start`:

```snello ignore
cmd := exec.Command("make", "test")
cmd.Dir = "/src/app".Clone()                  // where the child starts; this program's directory by default
cmd.Env = Some([]string{"CI=1".Clone()})      // the whole environment; None, the default, is this program's
cmd.Stdout = exec.Piped                       // where each stream goes: Inherit, Piped or Null
```

Each standard stream of the child goes where its field says: `Inherit`, the default, shares this program's, so the child writes to the same terminal or file; `Null` connects it to the null device; `Piped` connects it to this program, as a `Pipe` the `Child` holds.
