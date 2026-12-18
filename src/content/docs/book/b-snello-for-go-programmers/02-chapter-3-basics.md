---
title: "B.2. Chapter 3: Basics"
description: "Unchanged: package, import, :=, var inside a function, zero values for the types whose zero is a real value (chapter 18), exported names by capitalization,…"
---
Unchanged: `package`, `import`, `:=`, `var` inside a function, zero values for the types whose zero is a real value (chapter 18), exported names by capitalization, `func` with named parameters and grouped types, `if`, `for` over an array, a slice, a map, a string or a channel, `defer`, `len`, `cap`, `make`. Changed, in the rows below: package variables, ranges, several results, closures (chapter 6), semicolon insertion, and `panic`, which has no `recover`.

| In Go | In Snello |
|---|---|
| `int32`, `float64`, `uint8` | `i32`, `f64`, `u8`; `int`, `uint`, `byte`, `rune` as before |
| A package `var` is assigned from anywhere | A package `var` is read by every task and assigned by none: `counter cannot change: every task reaches a package variable` |
| `for i := range 10`, and `range` over a function | Refused, `cannot range over a value of type int`; a range runs over an array, a slice, a map, a string, a channel or an iterator, a value with a `Next` method (chapter 31) |
| Untyped constants: `x := 10 * 2.5` | Refused, `mismatched types int and f64 in *`: a literal takes its type from its context and a constant from its declaration (chapter 21); mix types with a conversion |
| `uint8(f)` for a float past the type's range is implementation-dependent: `uint8(300.7)` is 44 on arm64 | `u8(f)` is the nearest end of the range, and 0 for a NaN, on every processor |
| `x << n` with any integer count | the count has the type of the number shifted; a count of the width or more gives 0 or -1, as in Go |
| `s[a:b]` copies a string header; the bytes are shared by the GC | `s[a:b]` lends a `ref string`; the original must outlive it |
| `strings.ToLower(s)`, `strings.Fields(s)` | `s.ToLower()`, `s.Fields()`; the package has the functions too (chapter 14) |
| `go f(x)` | `spawn f(x)` |
| `func TestX(t *testing.T)`, `t.Errorf`, `t.Fatalf`, `t.Run`, `t.Log`, `t.Skip`, `t.TempDir`, `t.Cleanup` | `func TestX()` with no handle; `expect.Equal(ref got, ref want)` and the other assertions fail by a panic the runner catches; `testing.Run`, `testing.Log`, `testing.Skip`, `testing.TempDir()` whose `Drop` is the cleanup; record-and-continue is not kept, the first failed expectation ends the test |
| `go test ./...`, `go test -v -run Name` | `snello test DIR`, `snello test -v -run Name DIR`; one package at a time |
| `testify`'s `assert.Equal`, `go-cmp`'s diff | `expect.Equal`, printing got and want and the first difference in words; no library needed |
| `go test -race` | Nothing: a data race is a compile error in Snello, so there is no detector (chapters 10 and 16) |
| `func BenchmarkX(b *testing.B)`, `for b.Loop()`, `b.ReportAllocs()`, `go test -bench .` | `func BenchmarkX()`, `for testing.Loop()`, `testing.ReportAllocs()`, `snello test -bench . DIR`; the line has Go's columns, the count, `ns/op`, `B/op` and `allocs/op`, without Go's `-N` processor suffix and the `goos`, `goarch`, `pkg` and `cpu` lines before it |
| `break` inside `switch` or `select` ends that statement; a labeled `break outer` for the loop | `break` always ends the innermost loop; there are no labels |
| `if x := f(); x > 0 {` | Same. `if x := opt {` with no `;` is a binding on an optional |
| `append`, `delete`, `slices.Clone`, `new` | `xs.Push(v)`, `m.Remove(k)`, `xs.Clone()`, `&expr`; there is no `copy` into an existing slice, `copy is not defined here` |
| `nil` | None. An absent value is `T?` |
| `panic(v)` with a value of any type, and `recover` | Neither: a failure a program means is an `Err` or a `None` for its caller, and a bug, an index past the end or an `Expect` on a `None`, is a panic the runtime reports with its message; a task's panic reaches whoever joins its handle (chapters 17 and 28) |
| `a, b := f()` for two results | Same; several results are one tuple, returned as one, `return (n, right)`; the statement `return n, right` is refused with that form |
| An `if` is a statement | An `if` with an `else` is also an expression |
| A newline after `>` continues the line | A newline after `>` ends the line |
| The order of a variable's read against a call is left open: `ys[i] = f()` may read `i` after `f` | Everything is left to right: the indexes and keys of an assignment's places, then its values, then the stores |
