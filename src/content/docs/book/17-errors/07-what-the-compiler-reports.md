---
title: "17.7. What the compiler reports"
description: "The messages the compiler gives for error types: a ? it cannot convert, an error type that cannot be printed, and %+v on a value that is not an error."
---
The compiler gives these messages for the error types of this chapter:

| Message | When |
|---|---|
| `? cannot pass on an error of type io.Error from a function returning Result<string, SyncError>: SyncError holds an io.Error in Read and in Write; convert it` | two variants of the function's error type hold the error's type, as [? passes an error on](/book/17-errors/04--passes-an-error-on/) shows |
| `? cannot pass on an error of type io.Error from a function returning Result<string, ConfigError>: no variant of ConfigError holds an io.Error` | no variant of the function's error type holds the error's type |
| `Job does not implement Error: field run has type func(), which cannot be printed` | a type that lists `Error` and writes no `Error()` has a field `fmt` cannot print, as [The message](/book/17-errors/02-the-message/) shows |
| `fmt.Printf format %+v takes an error, not int` | `%+v` is given a value that is not an error, as [The cause](/book/17-errors/03-the-cause/) shows |
