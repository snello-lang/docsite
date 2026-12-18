---
title: "16.10. The environment and the working directory"
description: "testing.Setenv and testing.Chdir change an environment variable or the working directory for one test, and undo it when their value is dropped."
---
A test that needs an environment variable set, or another working directory, asks for it with a value whose `Drop` undoes it:

```snello test title="app_test.snello"
# package app
#
# import (
# 	"expect"
# 	"io"
# 	"os"
# 	"testing"
# )
#
# func save() Result<(), io.Error> {
# 	return os.WriteFile("app.json", ref []byte("{}"), 0o644)
# }
#
func TestSaveWritesHere() {
	dir := testing.TempDir()
	wd := expect.IsOk(testing.Chdir(dir.Path()))
	env := expect.IsOk(testing.Setenv("APP_MODE", "test"))
	expect.IsOk(save())                  // the program's own: writes app.json where it runs
	expect.IsOk(os.ReadFile("app.json")) // read back from the test's directory
}
```

- `testing.Setenv(key, value)` returns a `testing.Env`. It puts back the value the variable had, or unsets it when it had none.
- `testing.Chdir(dir)` returns a `testing.WorkDir`. It changes back to the directory before.

Both are undone when their value goes out of scope, a failed assertion included. They are undone in the reverse of the order they were made, so two settings of one variable come back in order.

Keep the value: `_ = testing.Setenv(...)` drops it where it is made, and undoes the setting at once.

## A test that changes them runs alone

The environment and the working directory belong to the whole process, so a test that changes them must run alone:

- `Setenv` and `Chdir` return an `Err` in a test that called `Parallel`, and on a task the test spawned.
- `Parallel` in a test that called either returns `false` and leaves the test sequential.

[Parallel tests](/book/16-testing/12-parallel-tests/) has the rest of `Parallel`.
