---
title: "18.5. The library"
description: "The standard library's handles come only from their constructors, and the library answers a caller's mistake with an option or a bool, never a panic."
---
With the rule, the library's handles exist only from their constructors, and the library panics on no mistake a caller can make:

- `sync`'s `Arc`, `Mutex`, `RwLock`, `Once`, `Counter` and `WaitGroup`, and `rc`'s `Rc` and `Weak`, implement `Drop` or hold a type that does. So a program gets one only from its `New` function, or from `Clone` and `Downgrade`. No handle can be empty.
- `strings.Repeat(s, n)` returns `string?`: `None` for a negative `n`, or for a string too long for an `int` to count.
- `WaitGroup.Add(n)` and `Done()` return `bool`: `false`, with the count left as it was, when the count would go below zero, as on a `Done` with no `Add` before it.
- `testing.Parallel()` returns `bool`: `false`, changing nothing, when the test runs in parallel already or the call is on a task the test spawned.

```snello title="library.snello"
# package main
#
# import (
# 	"fmt"
# 	"strings"
# 	"sync"
# )
#
# func main() {
fmt.Println(strings.Repeat("ab", 3) ?? "", strings.Repeat("ab", -1).IsNone())
// ababab true
wg := sync.NewWaitGroup()
fmt.Println(wg.Done(), wg.Add(1), wg.Done())
// false true true
# }
```

```text
ababab true
false true true
```

## What still panics

What still panics is what the language itself traps, a program's bug rather than a caller's choice: an index out of range, a division by zero, `Unwrap` on `None`, and running out of memory.

Inside `rc` and `sync`, no branch is left for a broken invariant. A handle holds its cell by address, with no empty state to check, so `Get`, `GetMut`, `Lock`, `Read` and `Write` have no case for a handle without its value. And since a program cannot call a `Drop` by hand, no handle outlives its cell.

The library's other panics are how a test fails or skips, which the runner catches: `expect`, `testing.Skip`, and `testing.TempDir` when the system makes no directory.
