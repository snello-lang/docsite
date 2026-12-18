---
title: "29.1. A producer that returns"
description: "A producer ends its channel by returning: its sending handle is dropped, and a range over the receiving end ends with it."
---
A function that sends on a channel takes a sending handle, `chan<- T`. When the function returns, the handle is dropped with its other locals. If it was the last sending handle, the channel has ended, and a receiver sees `None` once the values already sent are taken:

```snello
# package main
#
# import "fmt"
#
func produce(n int, out chan<- int) {
	for i := 1; i <= n; i++ {
		out <- i
	}
}

func numbers(n int) <-chan int {
	ch := make(chan int)
	spawn produce(n, ch.Clone())
	return ch
}
# func main() {

total := 0
for v := range numbers(5) {
	total += v
}
#
# 	fmt.Println("total", total)
# }
```

```text
total 15
```

Nothing closes the channel, and nothing could close it twice or too early: the end is the producer's return. Two lines in `numbers` carry the rule:

- `ch.Clone()` is moved into `produce`, where a `chan<- int` is wanted, so that handle keeps its sending end alone.
- `return ch` moves `ch` where a `<-chan int` is wanted, so the function's own handle keeps its receiving end alone.

After that, the producer's handle is the one sender, and the range in `main` ends when `produce` returns.

A `chan T` handle sends and receives, and counts on both sides. A producer that keeps a `chan T` keeps its channel open, however many `chan<- T` clones it hands away. The receivers wait on it until the `chan T` goes too.

That is the one thing to know when a range does not end: find the `chan T` that is still held, and narrow it or let it go. `var in <-chan int = ch` narrows a handle in place. A parameter, a field or a result typed with one end narrows the handle moved into it.
