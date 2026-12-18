---
title: "17.2. The message"
description: "An error type that writes no Error() gets one derived, the value as %v prints it; a type writes Error() itself for its own wording."
---
A type that lists `Error` and writes no `Error()` has it derived: the message is the value as `%v` prints it. That is the form [Enums](/book/04-structs-enums-match/02-enums/) shows for an enum, and the same for a struct or a type declared over a predeclared one. Nothing else is written for the message, so there is no second grammar to learn. The same rule serves an enum, a struct and `type Code int impl Error`:

```snello title="message.snello"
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
struct Pair impl Error {
	key string
	n   int
}
type Code int impl Error

# func main() {
fmt.Println(Missing("port"), Empty, Pair{key: "k", n: 1}, Code(42))
// Missing("port") Empty {k 1} 42
# }
```

```text
Missing("port") Empty {k 1} 42
```

A string field prints quoted inside a variant. So `Parse(cause strconv.Error)` prints as `Parse("strconv.Atoi: parsing \"q\": invalid syntax")`, with the cause's message inside. That line is right for a log, a test and a quick program, but it is not a line for an end user.

## A message of your own

A program that wants its own wording writes `Error()`, as it always could, and `?` and the rest of this chapter apply to it the same:

```snello title="wording.snello"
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
struct LoadError impl Error, Clone {
	path  string
	cause AppError
}

func (e ref LoadError) Error() string { return fmt.Sprintf("load %s", e.path) }
#
# func main() {
# 	fmt.Println(LoadError{path: "app.conf", cause: Empty})
# }
```

## A field that cannot be printed

The derived message needs every field to be a value `fmt` prints. A function value is not one, and neither is a trait value of a trait other than `Error` and `fmt.Stringer`. The compiler says so at the declaration, naming the field: `Job does not implement Error: field run has type func(), which cannot be printed`. A type that writes `Error()` itself may hold anything.

## Where an error prints

An error prints as its message wherever a value is printed: `Println`, `%v`, `%s`, `%q`, inside an `Err(...)`, a struct or a slice. A trait value of `Error` prints the same way, through the method of the value it holds, and so does a trait value of `fmt.Stringer`. A trait value of any other trait does not print yet.
