---
title: "2.7. Tests"
description: "Writing a test in a NAME_test.snello file with expect and testing, running it with snello test, and reading a failure."
---
A package's tests live beside it, in files named `NAME_test.snello`.

- A test file is part of the package only when the package is tested. `snello build` never reads one, and nothing of a test reaches a program's binary.
- A test is a plain function named `Test` and a capital, taking nothing and returning nothing.
- A test passes when it returns. It fails by a failed expectation, which is a panic the runner catches at the test's boundary, dropping what the test made.
- The `expect` package asserts, and the `testing` package runs. A test file alone may import them.

Here are the tests of a package `shapes`:

```snello test title="shapes_test.snello"
package shapes

import (
	"expect"
# 	"math"
	"testing"
)
#
# trait Shape {
# 	func (s ref Self) Name() string
# 	func (s ref Self) Area() f64
# }
#
# struct Circle impl Shape { Radius f64 }
#
# func (c ref Circle) Name() string { return "circle" }
#
# func (c ref Circle) Area() f64 { return math.Pi * c.Radius * c.Radius }
#
# struct Rect impl Shape {
# 	W f64
# 	H f64
# }
#
# func (r ref Rect) Name() string { return "rect" }
#
# func (r ref Rect) Area() f64 { return r.W * r.H }
#
# enum Kind impl Copy, Clone, Eq {
# 	Round
# 	Square
# }
#
# func Describe(k Kind) string {
# 	return match k {
# 		Round => "round",
# 		Square => "square",
# 	}
# }
#
# func Area<S: Shape>(s S) f64 { return s.Area() }

struct Case {
	name string
	kind Kind
	want string
}

func TestDescribe() {
	cases := []Case{
		Case{name: "round", kind: Round, want: "round"},
		Case{name: "square", kind: Square, want: "square"},
	}
	for _, c := range cases {
		testing.Run(ref c.name, func() { expect.Equal(ref Describe(c.kind), ref c.want) })
	}
}

func TestArea() {
	expect.Equal(ref Area(Rect{W: 2, H: 3}), ref 6.0)
	expect.True(Area(Circle{Radius: 1}) > 3.14)
}
```

## Running the tests

`snello test DIR` builds the package in `DIR` with its tests and a generated `main`, and runs it. When every test passes, it prints `ok  	shapes	0.001s`. Otherwise it prints each failure: the expression as the test wrote it, then `got` and `want`, and the first difference in words:

```text
--- FAIL: TestDescribe/square (0.00s)
    shapes_test.snello:14: expect.Equal(ref Describe(c.kind), ref c.want)
        got:  square
        want: squared   (string)
FAIL
FAIL	shapes	0.001s
```

- `snello test -v DIR` prints every test's lines.
- `-run NAME` runs the tests whose name holds NAME.

The compiler hands every assertion its file and line, and the call as the test wrote it. For `expect.True(n > limit)` it hands over the values of the operands too, so a failure reads `expect.True(n > limit) is false` and then `n is 2, limit is 3`.

[Testing](/book/16-testing/) has the rest: every assertion and the message it prints, subtests and tables, logging and skipping, temporary directories, parallel tests, benchmarks, golden files, the flags, testing a `main` package, and how it is all built.
