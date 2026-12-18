---
title: "10.3. What the compiler checks"
description: "What spawn may run, what a spawned closure takes with it, which values may cross to a task or a channel, and how a channel ends."
---
A `spawn` runs a call of a function, a method or a function value. The function value is a named function, a closure written there, or one held in a variable, a field or a parameter, which must borrow nothing.

A built-in, a conversion or a variant is no function: `cannot spawn print, a built-in: spawn runs a function, a method or a function value; spawn a closure that calls it`. Put the call in a closure: `spawn func() { print(n) }()`.

## What a spawned closure takes

A closure written in a `spawn` statement takes every variable it mentions with it. The move happens at the `spawn`, whatever the closure does with the variable inside, so the function cannot use the variable afterwards. A `Copy` value is copied in, as it is for any closure.

A channel the closure sends on is a handle like any other. So the task is given a clone of its own, `d` below, and `main` keeps `done`.

```snello title="moved.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
names := []string{"a", "b"}
done := make(chan ())
d := done.Clone()
spawn func() { fmt.Println(names); d <- () }()
// fmt.Println(names)             // error: names was moved into the task
<-done
# }
```

## What may cross

Each variable the closure takes, each argument of a spawned call, and a receiver taken by value must be `Send`. The message names the part that is not, as the table in [Send: what may cross](/book/10-concurrency/02-send-what-may-cross/) reads it: `cannot spawn with r.Clone(): rc.Rc<int> stays in its task`. A borrow cannot be passed to a spawned function at all: `a task cannot be given a borrow`.

A channel carries only `Send` values. The compiler says so where the channel type is written, rather than at each send:

- `make(chan rc.Rc<int>)` is refused with `a channel cannot carry rc.Rc<int>: rc.Rc<int> stays in its task`.
- `make(chan ref string)` is refused with `a channel cannot carry a borrow`.

A send then needs no check beyond the move it is, and a receive yields a `T?` the task owns.

## How a channel ends

A channel ends when its last sending handle is dropped ([Channels](/book/29-channels/)). A receive then yields `None` once the values already sent are taken, and a range over the channel ends.

There is no `close`, and nothing for it to do. In `produce`, in [The rule](/book/10-concurrency/01-the-rule/), `w` goes with the task, and the channel ends when the task does. A `chan T` handle sends and receives, so a producer that keeps one keeps its channel open. `produce` hands the receiving end away, since `out` is moved where a `<-chan Job` is wanted, and the task's `w` is the one sender left.

- `for v := range ch` receives until the end, and each `v` is owned by the loop body.
- `for range ch`, with no variable, drops each value as it arrives.

The other way round, a send on a channel whose last receiving handle is gone drops its value and goes on, where a Go goroutine would block forever. A producer that wants to stop asks `w.Open()`, which says whether a receiver remains.

A Go program can go wrong with a channel in five ways: a send on a closed one, a close of a closed one, a close by a receiver or by one of several senders, a receive no one will send to, and a send no one will receive. None of them can be written in Snello, with two exceptions, which wait, and which the deadlock report names ([What this removes](/book/29-channels/04-what-this-removes/)):

- a receive on a channel whose sending handle is kept and never used;
- a send on a channel whose receiving handle is kept and never used, `ch := make(chan int); ch <- 1`.

```snello title="merge.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Count {
# 	words int
# }
#
# func merge(workers []<-chan Count) <-chan Count {
# 	out := make(chan Count)
# 	for _, w := range workers {
# 		o := out.Clone()
# 		spawn func() {
# 			for r := range w {
# 				o <- r
# 			}
# 		}()
# 	}
# 	return out
# }
#
# func main() {
# 	workers := []<-chan Count{}
# 	for i := 1; i <= 3; i++ {
# 		ch := make(chan Count)
# 		s := ch.Clone()
# 		spawn func() { s <- Count{words: i} }()
# 		workers.Push(ch)
# 	}
# 	total := 0
for r := range merge(workers) {          // `workers` is moved into merge; the range borrows the channel merge returns
	total += r.words
}
# 	fmt.Println(total)
# }
```
