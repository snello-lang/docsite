---
title: "17.3. The cause"
description: "Source() gives the error under this one; asking it in a loop walks the chain, and %+v prints the whole chain for you."
---
`Source()` gives the error under this one. A type that writes none gives `None`.

## Writing a cause

A type that wraps another error writes `Source()`, returning an owned trait value. That is why the field is cloned: a trait value owns what it holds, as [A trait as a type](/book/11-traits/12-a-trait-as-a-type/) shows, and the method only lends the error it is called on:

```snello title="source.snello"
# package main
#
# import (
# 	"fmt"
# 	"io"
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
# struct LoadError impl Error, Clone {
# 	path  string
# 	cause AppError
# }
#
# func (e ref LoadError) Error() string { return fmt.Sprintf("load %s", e.path) }
func (e ref LoadError) Source() Error? { return Some(e.cause.Clone()) }
#
# func main() {}
```

So a type that is a cause lists `Clone`, as `AppError` does, and as the library's `io.Error` and `strconv.Error` do. The cost is one clone and one allocation each time a source is asked for, which is on the error path and nowhere else.

## Walking the chain

A chain is walked by asking. `Source()` on a trait value of `Error` goes to the method of the value it holds, so one loop serves every error:

```snello title="walk.snello"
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
# struct LoadError impl Error, Clone {
# 	path  string
# 	cause AppError
# }
#
# func (e ref LoadError) Error() string { return fmt.Sprintf("load %s", e.path) }
# func (e ref LoadError) Source() Error? { return Some(e.cause.Clone()) }
#
# struct Outer impl Error { inner LoadError }
#
# func (e ref Outer) Error() string { return "start" }
# func (e ref Outer) Source() Error? { return Some(e.inner.Clone()) }
#
# func load(path string) Result<int, AppError> {
# 	text := os.ReadToString(ref path)?
# 	n := strconv.Atoi(ref text)?
# 	return Ok(n)
# }
#
# func wrap(path string) Result<int, LoadError> {
# 	return match load(path.Clone()) {
# 		Ok(n) => Ok(n),
# 		Err(e) => Err(LoadError{path: path, cause: e}),
# 	}
# }
#
# func main() {
# 	e := match wrap("/nonexistent/x") {
# 		Ok(_) => return,
# 		Err(e) => e,
# 	}
# 	var boxed Error = Outer{inner: e}
if s := boxed.Source() {
	fmt.Println("source:", s)              // source: load /nonexistent/x
}
# }
```

```text
source: load /nonexistent/x
```

## Printing the chain

`%+v` prints the chain for you: the message, then each source's message after a colon and a space, down to the error with no source. On an error with no source, it prints the same as `%v`:

```snello title="chain.snello"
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
# struct LoadError impl Error, Clone {
# 	path  string
# 	cause AppError
# }
#
# func (e ref LoadError) Error() string { return fmt.Sprintf("load %s", e.path) }
# func (e ref LoadError) Source() Error? { return Some(e.cause.Clone()) }
#
# struct Outer impl Error { inner LoadError }
#
# func (e ref Outer) Error() string { return "start" }
# func (e ref Outer) Source() Error? { return Some(e.inner.Clone()) }
#
# func load(path string) Result<int, AppError> {
# 	text := os.ReadToString(ref path)?
# 	n := strconv.Atoi(ref text)?
# 	return Ok(n)
# }
#
# func wrap(path string) Result<int, LoadError> {
# 	return match load(path.Clone()) {
# 		Ok(n) => Ok(n),
# 		Err(e) => Err(LoadError{path: path, cause: e}),
# 	}
# }
#
# func main() {
# 	e := match wrap("/nonexistent/x") {
# 		Ok(_) => return,
# 		Err(e) => e,
# 	}
fmt.Printf("%v\n%+v\n", e, e)
// load /nonexistent/x
// load /nonexistent/x: Read("open /nonexistent/x: no such file or directory")

var boxed Error = Outer{inner: e}
fmt.Printf("%+v\n", boxed)
// start: load /nonexistent/x: Read("open /nonexistent/x: no such file or directory")
# }
```

```text
load /nonexistent/x
load /nonexistent/x: Read("open /nonexistent/x: no such file or directory")
start: load /nonexistent/x: Read("open /nonexistent/x: no such file or directory")
```

## The + flag

The `+` flag goes with `v` on an error and nowhere else. It takes a width but no precision, since a chain is not a text to cut. The compiler checks every format, as [fmt](/book/14-standard-library/08-fmt/) shows, so `%+v` on an `int` is refused, `fmt.Printf format %+v takes an error, not int`, and `%+d` is refused as the format is read.

The flag has one meaning. A message that includes its cause's text by hand, as `Parse("...")` does, prints that text twice under `%+v` only if the type also writes a `Source` for it. A type writes the cause into its message or gives it through `Source`, not both.
