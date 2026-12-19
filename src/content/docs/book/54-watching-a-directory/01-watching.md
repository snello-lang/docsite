---
title: "54.1. Watching a directory"
description: "os.Watch returns a Watcher whose Events channel gives an Event for each thing that happens in the directory."
---
`os.Watch` watches a directory and returns a `Watcher`. Its `Events` gives a channel, and each `Event` on it says what happened, its `Kind`, and to which path:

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
# 	dir := os.MkdirTemp("", "watch")?
w := os.Watch(ref dir)?
events := w.Events()
os.WriteString(ref filepath.Join(ref dir, "notes.txt"), "a note")?
for e := range events {
	if e.Kind == os.Created {
		fmt.Println("created", filepath.Base(ref e.Path))
		break
	}
}
# 	os.RemoveAll(ref dir)?
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("watch")
# }
```

```text
created notes.txt
```

- **A task of the `Watcher`'s waits on the system,** holding no thread, and sends each event. Your program receives them as it receives from any channel, in a `for` or in a `select` beside its other waits.
- **The path is the directory's path joined with the name.**
- **The watch ends** when the `Watcher` goes out of scope, when the scope it was made in is cancelled, and when the directory itself is removed, whose own path is then the last event's. The channel ends after the events already sent.
- **One directory is watched,** and not the directories in it. A program that watches a tree watches each of its directories, as it finds them.

A program that acts on each kind matches on it:

```snello ignore
for e := range w.Events() {
	match e.Kind {
		os.Created | os.Changed => rebuild(ref e.Path),
		os.Removed | os.Renamed => forget(ref e.Path),
		os.Rescan => rescan(ref dir),
	}
}
```
