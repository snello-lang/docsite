---
title: "8.2. Result<T, E>"
description: "A Result<T, E> is Ok(x) or Err(e): how to choose the error type, how Ok and Err get their types, and what to return on success with no value."
---
A `Result<T, E>` is either `Ok(x)` with an `x` of type `T`, or `Err(e)` with an `e` of type `E`. The error type is any type the program chooses. It is usually an enum with one variant per thing that can go wrong, or the trait `Error` itself, which holds any error. [Errors](/book/17-errors/) is about `E`:

```snello ignore
enum ConfigError impl Error {
	Unreadable(cause io.Error)
	BadValue(cause strconv.Error)
	Missing(key string)
}

func Load(path string) Result<Config, ConfigError> { ... }
func loadAny(path string) Result<int, Error> { ... }
```

`Ok(x)` and `Err(e)` take their full type from the context, since the argument says nothing about the other half. Writing `x := Ok(1)` with nothing asking for a type is an error.

A function that returns a result and has nothing to return on success returns `Result<(), E>`, and writes `return Ok(())`.

The methods are the option's, under the names `Expect`, `Unwrap`, `UnwrapOr`, `IsOk` and `IsErr`.
