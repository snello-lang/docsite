---
title: "53.2. A shared lock"
description: "LockShared and TryLockShared take a lock many readers may hold at once, which keeps out a writer's exclusive lock."
---
`LockShared` takes a shared lock: any number of `File`s may hold one at once, and none of them while another holds an exclusive lock. Readers take a shared lock, and a writer takes `Lock`, so that it writes while no one reads. `TryLockShared` is the shared lock's `TryLock`.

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
# 	path := filepath.Join(ref dir, "data.lock")
# 	os.WriteString(ref path, "")?
reader := os.OpenFile(ref path, os.O_RDWR, 0)?
other := os.OpenFile(ref path, os.O_RDWR, 0)?
writer := os.OpenFile(ref path, os.O_RDWR, 0)?
fmt.Println(reader.TryLockShared()?)
fmt.Println(other.TryLockShared()?)
fmt.Println(writer.TryLock()?)
# 	reader.Close()?
# 	other.Close()?
# 	writer.Close()?
# 	os.RemoveAll(ref dir)?
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("lock")
# }
```

```text
true
true
false
```
