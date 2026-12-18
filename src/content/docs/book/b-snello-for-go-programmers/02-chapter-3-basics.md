---
title: "B.2. Chapter 3: Basics"
description: "Which of Go's basics carry over to Snello unchanged, and what changes: number types, package variables, ranges, results, testing and panics."
---
This page maps [Basics](/book/03-basics/) onto Go. These carry over unchanged:

- `package`, `import`, `:=`, and `var` inside a function;
- zero values, for the types whose zero is a real value ([Which types have a zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/));
- exported names by capitalization;
- `func` with named parameters and grouped types;
- `if`, and `for` over an array, a slice, a map, a string or a channel;
- `defer`, `len`, `cap` and `make`.

The rows below are what changes: package variables, ranges, several results, closures ([Structs and closures that hold a borrow](/book/06-borrows/10-structs-and-closures-that-hold-a-borrow/)), semicolon insertion, and `panic` and `recover`, which Snello has neither of.

## The language

| In Go | In Snello |
|---|---|
| `int32`, `float64`, `uint8` | `i32`, `f64`, `u8`; `int`, `uint`, `byte` and `rune` as before |
| A package `var` is assigned from anywhere | A package `var` is read by every task and assigned by none: `counter cannot change: every task reaches a package variable` ([Package variables](/book/10-concurrency/07-package-variables/)) |
| `for i := range 10`, and `range` over a function | Refused: `cannot range over a value of type int`. A range runs over an array, a slice, a map, a string, a channel, or an iterator: a value with a `Next` method ([The trait](/book/31-iterators/01-the-trait/)) |
| Untyped constants: `x := 10 * 2.5` | Refused: `the two sides of * differ: 10 is an int, and 2.5 is an f64`. A literal takes its type from its context, and a constant from its declaration ([Its type](/book/21-constants/03-its-type/)). Mix types with a conversion |
| `uint8(f)` for a float past the type's range is implementation-dependent: `uint8(300.7)` is 44 on arm64 | `u8(f)` is the nearest end of the range, and 0 for a NaN, on every processor |
| `x << n` with any integer count | The count has the type of the number shifted. A count of the width or more gives 0 or -1, as in Go |
| `s[a:b]` copies a string header; the GC shares the bytes | `s[a:b]` lends a `ref string`; the original must outlive it |
| `strings.ToLower(s)`, `strings.Fields(s)` | `s.ToLower()`, `s.Fields()`; the `strings` package has the functions too ([Strings and strconv](/book/14-standard-library/07-strings-and-strconv/)) |
| `go f(x)` | `spawn f(x)` |
| `break` inside `switch` or `select` ends that statement; a labeled `break outer` ends the loop | `break` always ends the innermost loop. There are no labels |
| `if x := f(); x > 0 {` | The same. `if x := opt {`, with no `;`, binds the value of an optional |
| `append`, `delete`, `slices.Clone`, `new` | `xs.Push(v)`, `m.Remove(k)`, `xs.Clone()`, `&expr`. There is no `copy` into an existing slice: `copy is not defined here` |
| `nil` | None. An absent value is `T?` |
| `panic(v)` with a value of any type, and `recover` | Neither: `panic is gone`. A failure a program means is an `Err` or a `None` for its caller. A bug, such as an index past the end or an `Expect` on a `None`, is a panic the runtime reports with its message. A task's panic reaches whoever joins its handle ([What a panic prints](/book/17-errors/06-what-a-panic-prints/) and [A handle on a task](/book/28-tasks-that-fail/01-a-handle-on-a-task/)) |
| `a, b := f()` for two results | The same. Several results are one tuple, returned as one: `return (n, right)`. The statement `return n, right` is refused: `return gives one value, and several are one tuple` |
| An `if` is a statement | An `if` with an `else` is also an expression |
| A newline after `>` continues the line | A newline after `>` ends the line |
| The order of a variable's read against a call is left open: `ys[i] = f()` may read `i` after `f` | Everything is left to right: the indexes and keys of an assignment's places, then its values, then the stores |

## Testing

[Testing](/book/16-testing/) has the full story.

| In Go | In Snello |
|---|---|
| `func TestX(t *testing.T)`, `t.Errorf`, `t.Fatalf`, `t.Run`, `t.Log`, `t.Skip`, `t.TempDir`, `t.Cleanup` | `func TestX()`, with no handle. `expect.Equal(ref got, ref want)` and the other assertions fail by a panic the runner catches. `testing.Run`, `testing.Log`, `testing.Skip`, and `testing.TempDir()`, whose `Drop` is the cleanup. There is no record-and-continue: the first failed expectation ends the test |
| `go test ./...`, `go test -v -run Name` | `snello test DIR/...` for every package below a directory, `snello test DIR` for one, and `snello test -v -run Name DIR` |
| `testify`'s `assert.Equal`, `go-cmp`'s diff | `expect.Equal`, printing got and want and the first difference in words; no library needed |
| `go test -race` | Nothing: a data race is a compile error in Snello, so there is no detector ([The rule](/book/10-concurrency/01-the-rule/) and [What a test cannot do, and why](/book/16-testing/20-what-a-test-cannot-do-and-why/)) |
| `func BenchmarkX(b *testing.B)`, `for b.Loop()`, `b.ReportAllocs()`, `go test -bench .` | `func BenchmarkX()`, `for testing.Loop()`, `testing.ReportAllocs()`, `snello test -bench . DIR`. The line has Go's columns: the count, `ns/op`, `B/op` and `allocs/op`. It has no `-N` processor suffix, and no `goos`, `goarch`, `pkg` and `cpu` lines before it |
