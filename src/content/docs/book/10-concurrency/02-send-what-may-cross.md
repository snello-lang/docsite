---
title: "10.2. Send: what may cross"
description: "A value may cross to another task when its type is Send: which types are, how the compiler decides, and what to do when a value cannot cross."
---
A value may cross a task boundary when its type is `Send`. Nobody writes `Send` on a type; the compiler reads it off the type's structure, the way it reads `Copy`:

| Type | `Send` | Because |
|---|---|---|
| Numbers, `bool`, `string`, a channel handle | yes | nothing inside is shared |
| A struct, enum, tuple, option or result | when every field is | what it holds is what crosses |
| A slice, array, map or owned pointer `*T` | when `T` is | an owned container moves with its contents |
| `ref T`, `mut T` | never | tied to a frame of the task that made it |
| A trait used as a type, `Shape` | only if the trait refines `Send`: `trait Job: Send` | the type behind it is not known at the crossing |
| A type parameter `T` | only when bounded by it: `T: Send` | the body is checked once for every `T` |
| `rc.Rc<T>`, `rc.Weak<T>` | never | their count of handles is not atomic |

The last row is the one place structure is not the whole story. It is settled inside the library rather than by a rule of the compiler. The cell that `rc`'s handles share holds a field of the predeclared type `local`, which holds nothing and is not `Send`. So any type holding it stays in its task. A program cannot write `local`, and cannot list `Send` on a type either; both are read from the fields.

```snello title="account.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Account {
# 	balance int
# 	history []int
# }
#
# func run(a Account, out chan int) {
# 	out <- a.balance + len(a.history)
# }
#
# func main() {
# 	initial := 100
# 	ch := make(chan int)
spawn run(Account{balance: initial}, ch.Clone())      // Account is Send: an int and a slice of ints
# 	fmt.Println(<-ch)
# }
```

When a value cannot cross, the message names the part that stops it, not the type around it:

- an `rc.Rc<Node>` inside a struct is reported as `rc.Rc<Node> stays in its task`;
- a borrow as `ref Node is a borrow`;
- a trait value as `Shape does not refine Send`.

The fix is to say what was meant: clone the value, send a piece of it to each task, or share it through `sync.Arc` ([Sharing state: sync](/book/10-concurrency/06-sharing-state-sync/)).

There is no second property beside `Send`. Nothing in Snello changes a value through a shared `ref` except under a lock, so a value that is safe to send is safe to share, and one word covers both.
