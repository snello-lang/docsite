---
title: "53.1. Taking a lock"
description: "File.Lock waits for an exclusive lock on the whole file and TryLock takes it only if no one holds it; closing the File gives it back."
---
`Lock` takes an exclusive lock on the whole file, and waits while another holds one. `TryLock` does not wait: it returns `true` when the `File` holds the lock, and `false` when another holds it.

```snello
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# 	"path/filepath"
# )
#
# func run() Result<(), io.Error> {
# 	dir := os.MkdirTemp("", "lock")?
# 	path := filepath.Join(ref dir, "app.lock")
first := os.OpenFile(ref path, os.O_RDWR | os.O_CREATE, 0o644)?
first.Lock()?
second := os.OpenFile(ref path, os.O_RDWR, 0)?
fmt.Println(second.TryLock()?)
first.Close()?
fmt.Println(second.TryLock()?)
# 	os.RemoveAll(ref dir)?
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("lock")
# }
```

```text
false
true
```

- **The `File` holds the lock,** and gives it back when it is closed, by `Close` or when it goes out of scope. A program that ends gives back every lock it holds. There is no `Unlock`.
- **A lock is the `File`'s.** A second `File` of the same file, opened in the same program, waits for it as another program would, which is what `second` met above.
- **A `File` holds one lock at a time.** A `Lock` or a `TryLock` on a `File` that holds one already fails, `lock /run/app.lock: the file holds a lock already`, rather than wait for itself.
- **The wait holds the task's thread,** as a read of a file does, and a cancel of the task's scope does not end it. A program that must not wait calls `TryLock`.

A tool that allows one copy of itself at a time tries the lock and stops when another copy has it:

```snello ignore
lock := os.OpenFile(ref lockPath, os.O_RDWR | os.O_CREATE, 0o644)?
if !lock.TryLock()? {
	return Err(io.NewError("start", lockPath.Clone(), "another copy is running", io.Other))
}
```
