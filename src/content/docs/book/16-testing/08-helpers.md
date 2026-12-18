---
title: "16.8. Helpers"
description: "A check several tests share is a function marked with testing.Helper(), so its failure names the test's line and not the helper's."
---
A check that several tests share is written once, as a function, and marked with `testing.Helper()`. Its failure then names the test's line, not the helper's:

```snello test_fail title="sums_test.snello"
# package sums
#
# import (
# 	"expect"
# 	"testing"
# )
#
func checkSum(xs ref []int, want int) {
	testing.Helper()
	expect.Equal(ref sum(xs), ref want)
}

func TestSums() {
	checkSum(ref []int{1, 2}, 3)
	checkSum(ref []int{1, 2}, 4) // the failure is reported here
}
#
# func sum(xs ref []int) int {
# 	total := 0
# 	for _, x := range xs {
# 		total += x
# 	}
#
# 	return total
# }
```

```text
--- FAIL: TestSums (0.00s)
    sums_test.snello:15: checkSum(ref []int{1, 2}, 4)
        got:  3
        want: 4   (int)
FAIL
FAIL	sums	0.000s
```

The report gives the line where the helper is called and that call's text, then what the assertion inside found.

- A line the helper logs is placed at the same call.
- A helper that calls another is reported at the outermost call, the test's.

The compiler reads the `testing.Helper()` written in the function's own body when it compiles the program, and holds the place of every call of the function while it runs. The call does nothing when it runs, and nothing is looked up when a test fails.

Three cases keep their own lines:

- a closure that calls `testing.Helper()`, since it is called through a value;
- a helper called through a function value, which the compiler cannot see at the call;
- a call of a helper with an argument that may leave the function, `check(parse(s)?)`. The place is held before the arguments are made, and the leave would skip letting it go.
