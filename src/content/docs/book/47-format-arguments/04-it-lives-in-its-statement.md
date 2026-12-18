---
title: "47.4. It lives in its statement"
description: "A fmt.Args borrows the arguments of the call that built it, so it is used within that statement and never kept, spawned with or deferred."
---
An `Args` lends the arguments of the call that built it, so it is a value that holds borrows, under the rules of [Borrows](/book/06-borrows/). It also borrows what the call lays out for it in the caller's frame, which lasts until the statement that built it ends.

So an `Args` is passed on, formatted or dropped within that statement. Keeping it past the statement is refused:

```snello compile_fail
# package main
#
# import "fmt"
#
func pass(a fmt.Args) fmt.Args { return a }

# func main() {
# 	n := 1
fmt.Printf(pass("%d\n", n))      // formatted within the statement
a := pass("%d\n", n)             // a keeps a borrow of pass("%d\n", n), which is dropped when the statement ends
# 	fmt.Printf(a)
# }
```

While an `Args` lives, what it lends stays lent: an argument cannot be moved or changed during the call. A temporary given as an argument, `info("%s", fmt.Sprint(n))`, is dropped when the call returns, as a temporary lent to any call is.

## Tasks

No task is spawned with an `Args`, since a task holds no borrow. `spawn info("%d", n)` is refused with `a task cannot be given a borrow`. A logger that writes from a task of its own formats the line first, `fmt.Sprintf(a)`, and sends the string.

## Deferred calls

A deferred call, `defer info("%d\n", n)`, reads its arguments as a deferred `Printf` does:

| Argument | Read |
|---|---|
| a value that is `Copy` | saved when the `defer` runs |
| any other value | viewed until the call runs |
| a variable written `ref n` | read when the call runs |

The `Args` itself is built when the call runs.

A function cannot defer the formatting of an `Args` it was given, `defer fmt.Printf(a)`: the deferred call would run after the statement that built `a`. Format it first, `line := fmt.Sprintf(a)`, and defer the print of the string.
