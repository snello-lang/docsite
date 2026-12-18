---
title: "B.11. Chapter 14: The standard library"
description: "How Snello's standard library differs from Go's: os, paths, errors, fmt, strconv, io, bufio and bytes, package by package."
---
This page maps [The standard library](/book/14-standard-library/) onto Go. These carry over unchanged:

- import paths and package names, and `import m "math"` to rename;
- exported names by capitalization;
- `math.Pi`, `math.Sqrt`, `math.Abs`, `math.Min` and `math.Max`;
- how a float prints;
- the verbs `fmt` has, `%v`, `%d`, `%s`, `%q`, `%f` and `%t`, with a width and a precision.

## The library and the build

| In Go | In Snello |
|---|---|
| `float64` throughout `math` | `f64` throughout `math` |
| Each package is compiled once and linked; a call into another package is inlined when the callee is small | The library's code a program reaches is compiled as a module of its own beside the program's, once for each text, and kept in a cache. The link optimizes the two together, so the optimizer sees the body of every library function and decides inlining over the whole program |
| `GOROOT` holds the library's source | The library's source is embedded in the compiler: no directory and no variable say where it is |
| A function with no body is implemented outside Go, in assembly or through `go:linkname` | A function with no body is defined in C: the runtime's or the compiler's in the library, and a package's own `.c` files in a package that binds C. The main package may declare none ([Binding C](/book/15-binding-c/01-a-function-c-defines/)) |
| A generic function over arrays of any length is not possible: a type parameter is a type, so a function takes a slice, and the array leaves its owner's frame | A length parameter, `func Sum<N: int>(xs ref [N]f64) f64`, and `struct Ring<T, N: int>`, the length inferred from an array or given as a constant ([Lengths as parameters](/book/48-lengths-as-parameters/)) |

## os and paths

| In Go | In Snello |
|---|---|
| `os.ReadFile` returns bytes and an error | `os.ReadFile` returns `Result<[]byte, io.Error>`, and `os.ReadToString` a string ([Result](/book/08-option-result/02-resultt-e/)) |
| `os.Open` returns `(*File, error)`; `defer f.Close()` | `os.Open` returns `Result<File, io.Error>`. The file closes itself when it goes out of scope, and `Close()` consumes it to report the error |
| `os.LookupEnv` returns `(string, bool)` | `os.LookupEnv` returns a `string?`: `os.LookupEnv("HOME") ?? "/"` |
| `os.Setenv` also sets the C library's environment under cgo | `os.Setenv` changes the program's copy alone: a bound C library reads the environment the program started with |
| `os.O_RDONLY` and the other flags are the system's numbers | The same names, with numbers of Snello's own, the same on every system |
| `os.FileInfo` and `os.DirEntry` are interfaces | Structs with Go's methods but `Sys` and `Info`: `Name`, `Size`, `Mode`, `ModTime` and `IsDir` on a `FileInfo`; `Name`, `IsDir` and `Type` on a `DirEntry` |
| `runtime.NumCPU()` | `os.Cores()`. There is no `runtime` package and no `GOMAXPROCS`: the runtime starts one worker per processor, and adds one only when every worker is held by a task that does not let go |
| `os.Chtimes(name, atime, mtime)`, a zero `Time` leaving a time as it is | `os.Chtimes(ref path, atime time.Time?, mtime time.Time?)`: `None` leaves it, and no zero value stands for none |
| `os.Getuid()` is -1 on Windows | `os.Getuid()` and `os.Getgid()` are `int?`, `None` on Windows |
| `filepath.Abs`, `filepath.EvalSymlinks`, `filepath.WalkDir`, `filepath.Glob` | `os.Abs`, `os.EvalSymlinks`, `os.WalkDir`, `os.Glob`: what asks the system is `os`'s, and `filepath` asks it nothing |
| `filepath.WalkDir`'s `fn(path, d, err) error`, with `SkipDir` and `SkipAll` as errors | `fn(path ref string, found Result<ref os.DirEntry, io.Error>) os.Walk`, which answers `Continue`, `SkipDir`, `SkipAll` or `Stop(err)` |
| `path.Join(a, b, c)` takes any number | `path.Join(a, b)` takes two: `path.Join(ref path.Join(a, b), c)` |
| `filepath.Separator` is `\` on Windows, which takes `/` too, and `filepath.VolumeName` gives `C:` or `\\server\share` | The same: `filepath` follows the system, with `VolumeName`, and with `IsSeparator` where Go has `os.IsPathSeparator`. `path` separates with `/` everywhere ([path](/book/14-standard-library/05-path/)) |
| `path.Base`, `path.Ext` and `path.Split` return strings sharing the argument's memory | They lend parts of the argument: a `ref string`, with nothing copied |
| `signal.Stop(c)` leaves `c` open and blocking | `signal.Stop(ref c)`: the channel reads `None` once empty, its senders gone |

## Errors

[Errors](/book/17-errors/) has the full story.

| In Go | In Snello |
|---|---|
| `*fs.PathError` with `Op`, `Path` and `Err`; `errors.Is(err, fs.ErrNotExist)` | `io.Error` with `Op`, `Path` and `Msg`; `e.Kind() == io.NotExist` |
| Printing an `error` prints `err.Error()` | The same, for any type implementing the `Error` trait, and for a value of type `Error`, which holds any error as `error` does |
| `func f() (T, error)`, `if err != nil { return nil, err }` | `func f() Result<T, Error>` and `x?`: an error of any type passes into the `Error` value ([? passes an error on](/book/17-errors/04--passes-an-error-on/)) |
| `fmt.Errorf("load %s: %w", path, err)`, `errors.Unwrap`, `errors.Is` | A type with `Error()` for the message and `Source()` for the cause. `%+v` prints the chain, and `Is` is a `match` on the enum |
| `errors.New("message")` for a one-off error | An enum variant, or a struct listing `Error`: the message is derived from the value |
| Wrapping by hand at every `return err`: `return fmt.Errorf("read: %w", err)`, or an error type of the program's | `?` wraps the error in the one variant of the function's error enum that holds its type |

## fmt

| In Go | In Snello |
|---|---|
| A type with a `String() string` method prints as it does: a `fmt.Stringer` | A type prints as its `String` when it lists `impl fmt.Stringer`. Traits are named, not matched by method |
| `fmt.Formatter`, `Format(f fmt.State, verb rune)`, with `f.Width()` and `f.Flag('-')`, and the type padding by hand | `fmt.Formatter`, `Format(f mut fmt.State, verb rune)`, with `Width()` and `Precision()` as `int?`, `Minus()` and `Zero()`, and `Pad` and `PadNumber` applying them. `%+v` is an error's chain, so no `+` reaches a `Format` |
| `func Infof(format string, args ...any)`: each argument boxed in an interface, formatted whether the level is on or off, and checked by `go vet` alone | A logger's `func Info(a fmt.Args)`, called as `Printf` is, `Info("%d", n)`. The format is checked at the call, the arguments are lent, and nothing is formatted until a sink formats it ([Format arguments](/book/47-format-arguments/)) |
| `go vet` warns of a verb that does not fit its argument, and it prints `%!d(string=x)` at run time | The format is checked when the program is compiled, and a misfit is an error. `fmt` has `%v`, `%d`, `%x`, `%X`, `%o`, `%b`, `%c`, `%s`, `%q`, `%f`, `%e`, `%g` and `%t`, and no `%T`, `%p`, `%U`, `%E` or `%G`. Of the flags it takes the minus, the zero on a number, and the plus on `%v` of an error |
| `%x` on a float, a hexadecimal float; `%b` on a float | Refused: `%x`, `%X`, `%o` and `%b` take an integer, and `%x` and `%X` also the bytes of a string or a `[]u8` |
| `%05s` pads a string with zeros | Refused: the `0` flag goes with a number |
| `%*d` with a width above a million prints `%!(BADWIDTH)` when the program runs | No `*`: a width or precision is written in the format, a million at most, and a larger one is refused when the program is compiled |
| `fmt.Fprintln(os.Stderr, ...)`, `fmt.Fprintln(w, ...)` with `w io.Writer` | `fmt.Fprintln(mut os.Stderr(), ...)`: the writer is lent `mut`, and must implement the `io.Writer` trait. The streams are functions, since a package variable is never lent `mut` |
| `fmt.Fprintln` returns `(n, err)` | `fmt.Fprintln` returns nothing, and so do `Fprint` and `Fprintf` |
| `fmt.Print`, `fmt.Errorf`, `fmt.Sscanf` | Not in the library. Use `Printf`, or `Fprint` to `os.Stdout()`. An error is a type with `Error()` and `Source()`. Text is read with `bufio.Scanner` and `strconv` |

## strconv

| In Go | In Snello |
|---|---|
| `strconv.Atoi(s)` returns `(int, error)`; `*strconv.NumError` | `strconv.Atoi(s)` returns `Result<int, strconv.Error>`, with `Func`, `Text` and `Msg` |
| `err.(*strconv.NumError).Err == strconv.ErrRange` | `e.Kind() == strconv.Range` |
| `strconv.FormatFloat(f, 'g', -1, 64)` | `strconv.FormatFloat(f, -1)`: the shortest text that reads back, as `fmt` prints it |
| `strconv.FormatFloat(f, 'f', 2, 64)`, and `'e'` and `'g'` with a precision | `strconv.FormatFloat(f, 2)`: digits after the point. An exponent is `fmt.Sprintf("%.2e", f)` |
| `strconv.ParseFloat(s, 32)` returns a `float64` to convert | `strconv.ParseFloat32(s)` returns an `f32`, and `FormatFloat32` writes one |
| `strconv.ParseInt(s, 16, 64)`, with a `bitSize` | `strconv.ParseInt(s, 16)` reads an `int`, and `ParseUint` a `uint`. A narrower type is a comparison with its limit converted: `n <= int(math.MaxInt8)` |
| `strconv.FormatInt(n, 37)` panics | `strconv.FormatInt(n, base)` returns a `string?`: `None` for a base that is none |
| `strconv.Atoi("99999999999999999999x")` is `ErrRange` | `Syntax`: a range is a number's, and this text is none |
| `strconv.Unquote("''")` is the empty string | An error: an empty character literal is no literal, as in a program |
| `strconv.AppendInt(b, n, base)` returns the slice to assign | `strconv.AppendInt(mut b, n, base)` appends in place, and returns `false`, writing nothing, for a base outside 2 to 36 |
| `QuoteToASCII`, `QuoteRune`, `ParseComplex` | Not in the library: `%q` quotes a rune |

## Strings, readers and buffers

| In Go | In Snello |
|---|---|
| `strings.Builder` | The same, with `WriteString`, `WriteByte`, `WriteRune`, `Grow`, `Len`, `String` and `Reset` |
| `strings.NewReader(s)` | The same. The `Reader` owns the string, so `bufio` can hold it |
| `[]byte(s)` and `string(b)` copy | The same, but the bytes of an operand no code reads afterwards are given over, with no copy |
| `io.Reader` and `io.Writer` are interfaces; `io.Copy(dst, src)` dispatches dynamically | `io.Reader` and `io.Writer` are traits. `io.Copy` is generic over them, one copy per pair of types |
| `f.Seek(offset, io.SeekStart)`, a `whence` of 0, 1 or 2 | `f.Seek(io.Start(n))`, `io.Current(n)` or `io.End(n)`: a `SeekFrom`, and the position is a `u64` |
| `io.ReadFull` returns `io.EOF` with nothing read, and `io.ErrUnexpectedEOF` partway | `Ok(0)` with nothing read, and an error of `Kind` `io.UnexpectedEOF` partway |
| `io.Discard`, a variable | `io.Discard`, a type: `var sink io.Discard` |
| `sc.Split(bufio.ScanWords)`, which panics after `Scan` | `bufio.Words(mut r)`, a second constructor ([bufio](/book/14-standard-library/12-bufio/)) |
| `r.Peek(n)` returns bytes valid until the next read | The same bytes, lent: using them after the next read is a compile error |
| `r.UnreadByte()` returns an `error` | `r.UnreadByte()` returns a `bool`, as `UnreadRune` does |
| `bytes.Buffer`'s `WriteString` and `WriteByte` return an error that is always `nil`; `ReadByte` returns `io.EOF` at the end | They return nothing, and `ReadByte` returns a `byte?` |
| `b.Truncate(n)` panics for an `n` out of range | It keeps all for an `n` past the length, and none for one below zero, as a slice's `Truncate` does |
| `bytes.Equal(a, b)`, `bytes.Index(a, b)` | `a.Equal(b)`, `a.Find(b)`: methods of `[]byte` |
