---
title: "16.2. A test is a plain function"
description: "A test is a function named Test and a capital letter that takes and returns nothing; it passes when it returns and fails on a failed expectation."
---
A test is a function in a test file whose name begins with `Test` followed by a capital letter. It takes nothing and returns nothing.

- It passes when it returns.
- It fails by a failed expectation, which is a panic the runner catches at the test's boundary. On the way, the values with `Drop` methods that the test made are dropped: a file is closed, a directory removed, a lock given back.

There is no handle to pass around and no value to return. This test is from [`examples/packaged/shapes/shapes_test.snello`](https://github.com/snello-lang/snello/blob/main/examples/packaged/shapes/shapes_test.snello) in Snello's repository:

```snello ignore
package shapes

import (
	"expect"
	"testing"
)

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

A function named `Test` and a capital letter with any other signature is refused when the package is built for testing: `TestArea has the wrong signature: want func()`. So a test is never silently left unrun.

A benchmark has the same shape under the name `Benchmark`, as [Benchmarks](/book/16-testing/13-benchmarks/) shows.
