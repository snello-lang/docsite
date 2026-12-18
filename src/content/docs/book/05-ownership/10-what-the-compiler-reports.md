---
title: "5.10. What the compiler reports"
description: "The messages the compiler gives when a program breaks an ownership rule, and the page that explains each."
---
These are the messages the compiler gives when a program breaks a rule of this chapter, each with the page that explains it:

| Message | Explained in |
|---|---|
| `s is used after it was moved` | [Moving](/book/05-ownership/02-moving/) |
| `s is gone after the first pass of the loop` | [Moves in branches and loops](/book/05-ownership/04-moves-in-branches-and-loops/) |
| `s cannot leave the closure, which may run more than once` | [Closures](/book/06-borrows/05-how-long-a-borrow-lives/#closures) |
| `xs[0] cannot leave the slice it is in` | [Moving out of a container](/book/05-ownership/05-moving-out-of-a-container/) |
| `n.value cannot leave n, which is borrowed` | [Moving out of a container](/book/05-ownership/05-moving-out-of-a-container/) |
| `pick(...).name is borrowed, so it cannot be given away` | [A part of a value no name holds](/book/05-ownership/05-moving-out-of-a-container/#a-part-of-a-value-no-name-holds) |
| `(*mk()).name cannot leave a value that has no name` | [A part of a value no name holds](/book/05-ownership/05-moving-out-of-a-container/#a-part-of-a-value-no-name-holds) |
| `row().name cannot leave a value that has no name` | [A part of a value no name holds](/book/05-ownership/05-moving-out-of-a-container/#a-part-of-a-value-no-name-holds) |
| `n is used whole after a part of it was moved out of it` | [Partial moves](/book/05-ownership/06-partial-moves/) |

`s is used after it was moved` is the same whatever moved the value: a move in a branch, a closure that consumed it, or a method that took it, such as `Close`.
