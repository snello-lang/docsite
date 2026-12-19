---
title: "52.1. Mapping a file"
description: "os.MapFile returns a MappedFile, whose Bytes lends the whole file as a slice for as long as the mapping lives."
---
`os.MapFile` maps a file for reading and returns a `MappedFile`. `Bytes` lends the whole file as a `ref []byte`, which you read as any slice:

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
# 	dir := os.MkdirTemp("", "map")?
# 	path := filepath.Join(ref dir, "words.txt")
# 	os.WriteString(ref path, "mapped bytes\n")?
m := os.MapFile(ref path)?
fmt.Println(m.Len())
fmt.Println(m.Bytes()[:6].Text())
# 	os.RemoveAll(ref dir)?
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("map")
# }
```

```text
13
mapped
```

- **The file is read in place.** No bytes are copied into the program's memory, and a page of the file is read from the disk only when the program first touches it.
- **`Len` is the file's length when it was mapped,** and every index into `Bytes` is checked against it, as any slice's is.
- **The `MappedFile` owns the mapping.** It implements `Drop`: the mapping is undone when the `MappedFile` goes out of scope.
- **`Bytes` is a borrow of the `MappedFile`,** so no slice of it outlives the mapping. The compiler refuses a function that returns the bytes of a file it mapped itself:

```snello compile_fail
# package main
#
# import "os"
#
func firstBytes(path ref string) ref []byte {
	m := os.MapFile(path).Expect("map")
	return m.Bytes()
}
#
# func main() {
# 	_ = firstBytes("/etc/hosts")
# }
```

- **A `MappedFile` may be sent to another task,** which reads it there.
- **An empty file gives an empty slice,** with nothing mapped, since no system maps a file of no bytes. A directory is refused, `map /tmp: is a directory`, and a path that names nothing fails as `os.Open` fails.

## Bytes another program writes

The mapping shows the file as it is. A byte another program writes to the file is the byte your next read finds, on every system. Nothing of the file is held back in your program, so a read is always of the file.
