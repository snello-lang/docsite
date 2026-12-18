---
title: "16.11. Readers and writers that misbehave"
description: "testing/iotest wraps readers and writers that split, fail or log on purpose, to test code that reads however a source splits its bytes."
---
Code that reads must work however a source splits its bytes. A file gives a whole buffer at once, a connection a few bytes, a pipe whatever it holds. `testing/iotest` has readers that split on purpose. Each wraps a reader it borrows `mut`, as `io.LimitReader` does:

```snello test title="numbers_test.snello"
# package numbers
#
# import (
# 	"expect"
# 	"io"
# 	"strings"
# 	"testing/iotest"
# )
#
# func parse<R: io.Reader>(r mut R) Result<[]int, io.Error> {
# 	numbers := []int{}
# 	number := 0
# 	buf := make([]byte, 16)
# 	for {
# 		n := r.Read(mut buf)?
# 		if n == 0 {
# 			break
# 		}
#
# 		for _, b := range buf[:n] {
# 			if b == ',' || b == '\n' {
# 				numbers.Push(number)
# 				number = 0
# 			} else {
# 				number = number*10 + int(b-'0')
# 			}
# 		}
# 	}
#
# 	return Ok(numbers)
# }
#
func TestParseInPieces() {
	r := strings.NewReader("3,1,4\n")
	one := iotest.OneByteReader(mut r) // one byte each Read
	expect.EqualSlice(ref expect.IsOk(parse(mut one)), ref []int{3, 1, 4})
}
```

| Function | What it does |
|---|---|
| `OneByteReader(r)` | reads one byte at a time |
| `HalfReader(r)` | reads half of what each `Read` asks for, rounded up |
| `TimeoutReader(r)` | fails its second read with an `io.Error` of `Kind` `TimedOut`, reading nothing, and reads on after it, for code that must retry |
| `ErrReader(err)` | fails every read with `err` |
| `TruncateWriter(w, n)` | writes the first `n` bytes and takes the rest without writing them, reporting every write whole |
| `ReadLogger(prefix, r)`, `WriteLogger(prefix, w)` | write each read's or write's bytes to standard error, in hexadecimal, after the prefix, to see what a piece of code reads or writes |
| `CheckReader(newReader, content)` | checks a reader of the program's own, as described below |

## Checking a reader of your own

`CheckReader(newReader, content)` checks that a reader reads `content` back exactly:

- through buffers of one byte, of half the content, of all of it and of more, with a fresh reader from `newReader` each time;
- and that a read into an empty buffer reads nothing.

It returns an `io.Error` saying where the reader first went wrong, `reading with a buffer of 1: byte 3 is 6c where 6f was wanted`. A test asserts it with `expect.IsOk`.

Go's `DataErrReader` has no counterpart. It checks that code handles data and an error from one call, and a Snello `Read` returns a count or an `Error`, never both.
