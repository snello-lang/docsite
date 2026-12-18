---
title: "14.1. Importing a package"
description: "How to import a package and name its members, how to read its documentation with snello doc, and what a library function costs."
---
An import names a package by its path. The program refers to the package's members through the last element of the path and a dot: `math.Pi`, `math.Sqrt(x)`.

- **A different name** may be given, `import m "math"`, and the members are then `m.Pi` and `m.Sqrt`.
- **Only the exported names** of a package are visible, the ones starting with a capital letter. The rest are the package's own.
- **A path the library does not have** is reported at the import, `package nosuch is not in the standard library`. Nothing further is said about the names the program takes from it.

## Documentation

`snello doc` prints every package's documentation ([Reading the documentation](/book/37-documenting-a-package/02-reading-the-documentation/)):

- `snello doc strings` for a package;
- `snello doc strings.Builder` for a name in it;
- `snello doc builtin` for what needs no import.

The [builtin file](https://github.com/snello-lang/snello/blob/main/std/builtin/builtin.snello) in Snello's repository declares what needs no import, each with its comment, as Go's package `builtin` does: the basic types, `Option` and `Result` with their methods, the methods of slices, maps and strings, the built-in functions and the standard traits. `import "builtin"` is refused with `package builtin is not imported: its names are predeclared`.

## What a library function is

A library package is ordinary Snello, compiled with the program into the same binary. So a library function costs what a function of the program costs, and the compiler sees through the call as it sees through any other. A library function is a value like any function:

```snello
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
func apply(f func(f64) f64, x f64) f64 { return f(x) }

# func main() {
fmt.Println(apply(math.Sqrt, 2) > 1.41)   // true
# }
```

```text
true
```

A few library functions are not written in Snello. The runtime provides them in C, and the package declares them without a body, `func Sqrt(x f64) f64`. The compiler provides `fmt`'s and `os.Exit`, declared the same way. Elsewhere a function without a body is refused, `missing function body`, unless its package binds C, which declares its C functions the same way: [Binding C](/book/15-binding-c/) shows how.

A library's types are named through the package too, `io.Error`, `os.File`, in a signature or an `impl` list alike. Only their exported fields and methods are reachable from outside the package.
