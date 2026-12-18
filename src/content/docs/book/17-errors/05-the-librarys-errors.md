---
title: "17.5. The library's errors"
description: "The errors os, net and strconv return, io.Error and strconv.Error, the kinds to match on, and how a program tells failures apart."
---
The standard library's functions that can fail return one of two error types:

| Returned by | Error | Holds | `Kind` |
|---|---|---|---|
| every `os` and `net` function that can fail | `io.Error` | the operation, the path or address, and the system's reason | `NotExist`, `Permission`, `Exists`, `Refused`, `Reset`, `TimedOut` or `Other` |
| `strconv.Atoi` and `ParseFloat` | `strconv.Error` | the function, the text and the reason | `Syntax` or `Range` |

[io and os](/book/14-standard-library/03-io-and-os/) and [strings and strconv](/book/14-standard-library/07-strings-and-strconv/) have both. Neither wraps another error, so their `Source` is `None`. Both are `Clone`, so a program's error may hold one and give it through its own `Source`.

A program that must tell failures apart matches on its own enum, and reaches the kind through the field:

```snello title="kinds.snello"
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# 	"strconv"
# )
#
# enum AppError impl Error, Clone {
# 	Read(cause io.Error)
# 	Parse(cause strconv.Error)
# 	Missing(key string)
# 	Empty
# }
#
# func load(path string) Result<int, AppError> {
# 	text := os.ReadToString(ref path)?
# 	n := strconv.Atoi(ref text)?
# 	return Ok(n)
# }
#
# func main() {
match load("app.conf") {
	Ok(n)                                   => fmt.Println(n),
	Err(Read(e)) if e.Kind() == io.NotExist => fmt.Println("no config, using defaults"),
	Err(e)                                  => { fmt.Println(e); os.Exit(1) },
}
# }
```

A test asserts on an error with `expect.IsErr`, which gives the error back for a closer look, as [The assertions](/book/16-testing/04-the-assertions/) shows.
