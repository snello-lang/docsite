---
title: "17.1. The Error trait"
description: "A type is an error when it lists the standard trait Error, whose two methods give its message and its cause; the trait is also a type."
---
A type is an error when it lists the standard trait `Error`:

```snello ignore
trait Error {
	func (s ref Self) Error() string
	func (s ref Self) Source() Error?
}
```

`Error()` is the message. `Source()` is the error this one wraps, or `None`. Both are written for you when you write nothing, so the shortest error type is one line:

```snello
# package main
#
# import (
# 	"io"
# 	"strconv"
# )
#
enum AppError impl Error, Clone {
	Read(cause io.Error)
	Parse(cause strconv.Error)
	Missing(key string)
	Empty
}
#
# func main() {}
```

The trait's name is also a type, as [A trait as a type](/book/11-traits/12-a-trait-as-a-type/) shows. A value of type `Error` holds any error. `Result<T, Error>` is a function's way of saying it fails with something that has a message, without naming which.
