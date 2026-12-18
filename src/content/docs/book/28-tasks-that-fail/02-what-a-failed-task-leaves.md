---
title: "28.2. What a failed task leaves"
description: "What a contained panic does as it ends its task: its message, its drops and deferred calls, then the Err; and what it leaves as it is."
---
A contained panic ends its task as an uncontained one ends the program, and in the same order.

First, **the message is printed** on the standard error stream when the panic happens, `panic: index out of range [3] with length 3`. The task's trace is under it, as [What a panic prints](/book/17-errors/06-what-a-panic-prints/) shows. So a failure the program only counts still shows. A program that wants silence redirects its standard error.

Then **the values with a `Drop` method** that the task made since it started are dropped, innermost first. **So are the channel handles it held**, since a handle lost would keep its channel open for every other handle. **Its deferred calls run**, once each.

The audit below prints how far the task got, whether the task returned or failed:

```snello
# package main
#
# import "fmt"
#
struct Audit impl Drop {
	step int
}

func (a mut Audit) Drop() { fmt.Println("audit: reached step", a.step) }

func check(readings [3]int, want int) int {
	audit := Audit{step: 0}
	total := 0
	for i := 0; i < want; i++ {
		total += readings[i]
		audit.step = i + 1
	}

	return total
}
#
# func main() {
# 	fine := spawn check([3]int{3, 4, 5}, 3)
# 	match fine.Join() {
# 		Ok(total) => fmt.Println("checked", total),
# 		Err(p) => fmt.Println("check failed:", p.Message()),
# 	}
#
# 	broken := spawn check([3]int{1, 2, 3}, 4) // asks for a fourth reading of three
# 	match broken.Join() {
# 		Ok(total) => fmt.Println("checked", total),
# 		Err(p) => fmt.Println("check failed:", p.Message()),
# 	}
# }
```

```text
audit: reached step 3
checked 12
audit: reached step 3
check failed: index out of range [3] with length 3
panic: index out of range [3] with length 3
	check at main.snello:15
```

Last, **the task hands its `Err` to the handle** and ends. `Join` returns after the drops, so what a `Drop` prints comes before what the joiner prints, as the output shows.

Two things a failed task leaves as they are:

- **A lock the task held is released by its guard's drop, and nothing more.** The value under it may be half changed, since the task stopped in the middle of changing it, and a later `Lock` finds it so. A task whose panic is contained should own its state, or share only what one step changes whole.
- **The plain memory of the frames the panic abandoned**, such as a slice of numbers or a message a `Sprintf` built, stays allocated until the process ends, as it does for a failed test ([What a test cannot do, and why](/book/16-testing/20-what-a-test-cannot-do-and-why/)). A guard per owned value would free it, but was measured at twice the time of the JSON benchmarks and fifteen times the cost of a variadic call, for every program; and a panic is a bug the program fixes.

A debug build counts those blocks among what was not released, and says why: `2 panics were contained, by a task's handle or a test's catch; the memory of the frames a panic abandons is not released`.

The example passes its readings as an array, a value of the frame, so its debug build reports nothing. A server that contains a panic now and then loses the frames of that one task. One that contains thousands has a bug to fix.
