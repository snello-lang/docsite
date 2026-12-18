---
title: "16.4. The assertions"
description: "The assertions of the expect package, what each checks and prints when it fails, and how to use the ones that return a value."
---
Every function of `expect` fails the test when its condition does not hold, and does nothing otherwise. Each takes its operands by `ref`, so a test asserts on a value and keeps it.

| Assertion | Fails unless |
|---|---|
| `expect.Equal(ref got, ref want)` | the two are equal, for any type with `Eq`; prints got, want and the type |
| `expect.NotEqual(ref got, ref want)` | they differ; prints the value both are |
| `expect.EqualSlice(ref got, ref want)` | the slices are equal element by element; prints both with their lengths and the first element that differs |
| `expect.EqualText(ref got, ref want)` | the two strings are equal; prints the first line that differs, with the line counts when they differ |
| `expect.True(cond)`, `expect.False(cond)` | the condition is as said; prints the expression as written and, for a comparison, the values of its operands |
| `expect.Fail(msg)`, `expect.Failf(format, args...)` | never: fails with the message, `Failf` formatted as `fmt.Sprintf` formats |
| `expect.IsSome(o)`, `expect.IsNone(o)` | the option is as said; `IsSome` returns the value it held, `IsNone` prints the value it found |
| `expect.IsOk(r)`, `expect.IsErr(r)` | the result is as said; `IsOk` returns the value and `IsErr` the error, and each prints the other side when it is wrong |
| `expect.Contains(s, sub)`, `expect.HasPrefix(s, p)`, `expect.HasSuffix(s, s2)` | the string holds, starts or ends with the other |
| `expect.ContainsElem(ref xs, ref v)` | the slice holds the element |
| `expect.Len(ref xs, n)`, `expect.Empty(ref xs)` | the slice has `n` elements, or none; prints the count found |
| `expect.Panics(f)`, `expect.PanicsWith(f, msg)` | the function panics, with exactly that message for the second; the panic is caught and its values dropped, and the test goes on |
| `expect.Golden(name, ref got)` | the text equals `testdata/NAME.golden`, as [Golden files](/book/16-testing/15-golden-files/) shows |

`IsSome`, `IsOk` and `IsErr` carry `Is` because `Some`, `Ok` and `Err` are the variants' own names. A function of the package with one of those names would hide the variant from the package's own `match` patterns.

`IsSome` and `IsOk` return what they found. A test that needs the value writes one assertion per line:

```snello test title="more_test.snello"
# package more
#
# import (
# 	"expect"
# 	"io"
# )
#
# func Parse(s ref string) Result<int, io.Error> {
# 	if s == "1" {
# 		return Ok(1)
# 	}
#
# 	return Err(io.NewError("parse", s.Clone(), "not a number", io.Other))
# }
#
# func TestParse() {
v := expect.IsOk(Parse("1"))
expect.Equal(ref v, ref 1)
# }
```
