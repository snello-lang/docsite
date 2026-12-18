---
title: "17.4. ? passes an error on"
description: "How ? passes an error of another type into the one variant that holds it or into a trait value, and when you write the conversion yourself."
---
`x?`, in a function returning `Result<T, E>`, returns `Err` with the error when `x` is `Err`, as [?: pass the failure up](/book/08-option-result/06--pass-the-failure-up/) shows. When the error's type is `E`, it is passed as it is. When it is not, `?` passes it on wherever an assignment would take it, and into the one variant that holds it.

## Into the variant that holds its type

When `E` is an enum with exactly one variant whose only field has the error's type, `?` wraps the error in that variant. `Read(cause io.Error)` takes an `io.Error`, and `Parse(cause strconv.Error)` a `strconv.Error`, with nothing written:

```snello title="variant.snello"
# package main
#
# import (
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
func load(path string) Result<int, AppError> {
	text := os.ReadToString(ref path)?         // an io.Error becomes Read(e)
	n := strconv.Atoi(ref text)?               // a strconv.Error becomes Parse(e)
	return Ok(n)
}
#
# func main() {}
```

## Into a trait value

When `E` is a trait the error's type implements, `?` makes the trait value. With `Error` itself, a function fails with any error, which is the shape of a function returning `(T, error)` elsewhere:

```snello title="any.snello"
# package main
#
# import (
# 	"fmt"
# 	"os"
# 	"strconv"
# )
#
func loadAny(path string) Result<int, Error> {
	text := os.ReadToString(ref path)?         // an io.Error becomes an Error value
	n := strconv.Atoi(ref text)?               // and so does a strconv.Error
	return Ok(n)
}

# func main() {
match loadAny("/nonexistent/x") {
	Ok(n)  => fmt.Println(n),
	Err(e) => fmt.Println("error:", e),        // error: open /nonexistent/x: no such file or directory
}
# }
```

```text
error: open /nonexistent/x: no such file or directory
```

## As it is

When the types match, the error passes as it is: `parse(text)?` inside a function returning the same `Result<int, AppError>`.

## When you write the conversion

`?` refuses in three cases:

- **Two variants hold the same type.** The choice is the program's: `? cannot pass on an error of type io.Error from a function returning Result<string, SyncError>: SyncError holds an io.Error in Read and in Write; convert it`.
- **No variant holds the type.** The message gives the reason: `no variant of ConfigError holds an io.Error`.
- **The variant has two fields**, `Unreadable(path string, cause io.Error)`. It is not a target, since `?` has nothing to put in the other field.

In each case, the conversion is written as it always was. Write a `match`, or `MapErr` with a closure that clones what it keeps, since `MapErr`'s closure may run more than once and so moves nothing it captures:

```snello title="wrap.snello"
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
#
# func load(path string) Result<int, AppError> {
# 	text := os.ReadToString(ref path)?
# 	n := strconv.Atoi(ref text)?
# 	return Ok(n)
# }
#
func wrap(path string) Result<int, LoadError> {
	return match load(path.Clone()) {
		Ok(n) => Ok(n),
		Err(e) => Err(LoadError{path: path, cause: e}),
	}
}
#
# func main() {}
```

The conversion is one step: `?` never wraps an error in a variant whose field is itself an enum holding the error. And it belongs to `?` alone: `return Err(e)`, an assignment and `MapErr` take exactly the type written.
