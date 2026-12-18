---
title: "28.2. What a failed task leaves"
description: "A contained panic ends its task as an uncontained one ends the program, and in the same order:"
---
A contained panic ends its task as an uncontained one ends the program, and in the same order:

- **The message is printed** on the standard error stream when the panic happens, `panic: index out of range [3] with length 3`, with the task's trace under it as chapter 17 shows, so that a failure the program only counts still shows. A program that wants silence redirects its standard error.
- **The values with a `Drop` method** the task made since it started are dropped, innermost first, **and so are the channel handles it held**, since a handle lost would keep its channel open for every other handle; **its deferred calls run**, once each. The audit below prints how far the task got, whether the task returned or failed:

```snello ignore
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
```

- **Then the task hands its `Err` to the handle** and ends. `Join` returns after the drops, so what a `Drop` prints comes before what the joiner prints, as the example's output shows.

Two things a failed task leaves as they are. **A lock the task held is released by its guard's drop and nothing more**: the value under it may be half changed, since the task stopped in the middle of changing it, and a later `Lock` finds it so. A task whose panic is contained should own its state, or share only what one step changes whole. **The plain memory of the frames the panic abandoned**, a slice of numbers or a message a `Sprintf` built, stays allocated until the process ends, as it does for a failed test (chapter 16): a guard per owned value, which would free it, was measured at twice the time of the JSON benchmarks and fifteen times the cost of a variadic call, for every program, and a panic is a bug the program fixes. A debug build counts those blocks among what was not released and says why: `2 panics were contained, by a task's handle or a test's catch; the memory of the frames a panic abandons is not released`. The example passes its readings as an array, a value of the frame, so that its debug build reports nothing; a server that contains a panic now and then loses the frames of that one task, and one that contains thousands has a bug to fix.
