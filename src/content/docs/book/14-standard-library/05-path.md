---
title: "14.5. path"
description: "The path and path/filepath packages, which work on paths as strings, and the os functions that ask the system about a path."
---
`path` works on paths as strings. It asks the system nothing, so it serves a path in a URL as well as a file's. Its functions are Go's, with Go's results.

```snello
# package main
#
# import (
# 	"fmt"
# 	"path"
# )
#
# func main() {
path.Clean("a//b/./c/../d/")        // "a/b/d": the shortest path naming the same place
path.Join("/usr/lib", "../bin")     // "/usr/bin": joined with a slash, then cleaned
path.Dir("/usr/lib/snello")         // "/usr/lib"
path.Base("/usr/lib/snello")        // "snello"
path.Ext("notes.tar.gz")            // ".gz"
dir, file := path.Split("a/b/c.txt") // "a/b/" and "c.txt"
path.IsAbs("/usr")                  // true
path.Match("*.txt", "notes.txt")    // Ok(true): the shell's patterns, * and ? stopping at a slash, [a-z] a class
# 	fmt.Println(dir, file)
# }
```

`filepath` is the same for the system's own paths, a backslash on Windows. It adds:

- `Match`, with the system's separator;
- `SplitList`, for a list such as `PATH`;
- `ToSlash` and `FromSlash`, for a path that crosses systems;
- `IsLocal`, which says whether a name stays under the current directory: the check a program makes before joining a name it was given to a directory of its own.

## Asking the system

All of those read strings and ask the system nothing. What asks the system of a path is `os`'s:

- `os.Abs` makes a path absolute against the current directory;
- `os.EvalSymlinks` follows every link in it;
- `os.WalkDir` walks a tree;
- `os.Glob` lists the files fitting a pattern, an element at a time.

```snello no_run
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# )
#
# func run() Result<(), io.Error> {
# 	root := "."
for _, name := range ref os.Glob("logs/*.log")? {
	os.Remove(ref name)?
}

os.WalkDir(ref root, func(path ref string, found Result<ref os.DirEntry, io.Error>) os.Walk {
	match found {
		Ok(e) => fmt.Println(path, e.IsDir()), // the entry, as its directory listed it
		Err(e) => fmt.Println("unreadable:", e), // the error that stopped a directory from being read
	}

	return os.Continue // or os.SkipDir, os.SkipAll, os.Stop(err)
})?
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

`WalkDir` gives the directory before what it holds, the entries in the order of their names. It reads each directory once, and follows no link. Its function answers with a `Walk`:

| `Walk` | What it does |
|---|---|
| `Continue` | goes on |
| `SkipDir` | skips the directory just given, or, after a file, the rest of its directory |
| `SkipAll` | stops the walk |
| `Stop(err)` | stops with an error, which `WalkDir` returns |

## Clean, Join and the parts of a path

`Clean` applies four rules until none applies:

1. Several slashes become one.
2. An element that is a single dot is dropped.
3. An element that is two dots is dropped with the element before it.
4. Two dots at the start of a path that starts with a slash are dropped.

So a path a user typed that climbs out of where it started shows it after `Clean`, by starting with two dots. The [paths example](https://github.com/snello-lang/snello/blob/main/examples/paths/paths.snello) uses that to refuse one.

`Join` takes two paths, where Go's takes any number. Three are joined two at a time, `path.Join(ref path.Join(a, b), c)`. An empty one is left out, and the result is cleaned.

`Base`, `Ext` and `Split` lend parts of the path they are given. Nothing is copied, and the borrow rules keep the path alive while the part is used. `Clean`, `Join` and `Dir` return a new string. A path that is clean already, which most are, is checked in one pass and copied; one that is not is rewritten an element at a time.

## path/filepath

`path/filepath` is the same seven functions for the paths of files, with the system's separator, `filepath.Separator`: a slash on Linux and macOS, where the two packages agree, and a backslash on Windows. On Windows `filepath`:

- takes a slash as a separator too, as the system does;
- writes a backslash wherever it cleans or joins;
- keeps a path's volume in front: a drive, `C:`, a share, `\\server\share`, or a device's path, `\\?\C:`. `filepath.VolumeName` gives it, and `Dir` and `Clean` never take it away.

`filepath.IsSeparator(c)` says whether a byte is a separator.

A program that means a file's path says `filepath`. One that means a path in a URL says `path`, whose separator is a slash everywhere.
