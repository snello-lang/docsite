---
title: "47.4. It lives in its statement"
description: "An Args lends the arguments of the call that built it, so it is a value that holds borrows, under the rules of chapter 6."
---
An `Args` lends the arguments of the call that built it, so it is a value that holds borrows, under the rules of [chapter 6](/book/06-borrows/). It also borrows what the call lays out for it in the caller's frame, which lasts until the statement that built it ends. So an `Args` is passed on, formatted or dropped within that statement, and kept past it is refused:

```snello ignore
func pass(a fmt.Args) fmt.Args { return a }

fmt.Printf(pass("%d\n", n))      // formatted within the statement
a := pass("%d\n", n)             // cannot keep a borrow of a temporary: the Args pass(...) is called with is dropped when the statement ends
```

While it lives, what it lends is lent: an argument cannot be moved or changed during the call. A temporary given as an argument, `info("%s", fmt.Sprint(n))`, is dropped when the call returns, as a temporary lent to any call is.

No task is spawned with one, since a task holds no borrow: `spawn info("%d", n)` is refused, `a task cannot be given a borrow`. A logger that writes from a task of its own formats the line first, `fmt.Sprintf(a)`, and sends the string.

A deferred call, `defer info("%d\n", n)`, reads its arguments as a deferred `Printf` does: a value that is `Copy` is saved when the `defer` runs, another argument is viewed until the call runs, a variable written `ref n` is read then, and the `Args` is built when the call runs. A function cannot defer the formatting of an `Args` it was given, `defer fmt.Printf(a)`, since the deferred call would run after the statement that built `a`: format it first, `line := fmt.Sprintf(a)`, and defer the print of the string.
