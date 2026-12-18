---
title: "10.7. Package variables"
description: "A package variable is reached by every task, so it is never assigned, lent mut or moved: how to change one, and when its initializer runs."
---
A `var` at the top level of a file is a package variable. It is the one value no move ever touches. A `spawn` moves what its closure mentions, and a channel moves what it carries, but a package variable is mentioned by no one and reached by every task. So it is under one rule, in three sentences:

1. It may be read from any task and lent as `ref`, and it is never assigned, lent as `mut` or moved out of.
2. Its type is one every task may share, `Send`, so an `rc` handle cannot be one.
3. A change goes through what it holds: a `Counter`, an `Atomic` or a lock.

```snello title="package.snello"
# package main
#
# import (
# 	"fmt"
# 	"sync"
# )
#
var names = []string{"round", "square"}       // read anywhere, by any task
var hits = sync.NewCounter(0)                  // hits.Add(1) from any task, exact
var state = sync.NewAtomic("idle")             // state.Swap("busy".Clone()), state.Load()
var cache = sync.NewMutex(map[string]int{})    // g := cache.Lock(); g.Get().Insert(k, v)
var config = load("snello.toml")               // a call: made once, on first use
var zones = sync.NewLazy(loadZones)            // zones.Get(): loadZones runs on the first Get
#
# func load(path string) string {
# 	return path
# }
#
# func loadZones() []string {
# 	return []string{"UTC".Clone()}
# }
#
# func main() {
# 	hits.Add(1)
# 	state.Swap("busy".Clone())
# 	{
# 		g := cache.Lock()
# 		g.Get().Insert("k".Clone(), 1)
# 	}
# 	fmt.Println(names, hits.Load(), state.Load(), config, zones.Get())
# }
```

The compiler refuses the three ways of changing one: an assignment, a `mut` lent to a function or a method, and a move out. For an assignment, it says:

```text
main.snello:6:2: counter cannot change: every task reaches a package variable

  3 | var counter = 0
    |     ------- declared for the whole package
    ...
  6 |     counter = 1
    |     ^^^^^^^ changed here

  write: var counter = sync.NewCounter(...)
```

## When a package variable is made

A package variable whose initializer is a call, such as `config` above, is made once, on first use, by whichever task reaches it first.

- A task that reaches it while another is making it waits.
- A variable never used is never made, so it costs nothing.
- A package variable cannot be named `_`: nothing can use it, so its value would never be computed.
- An initializer that reads its own variable through another function is a panic naming it: `package variable a is read by its own initializer`.
- An initializer is plain code. One that waits for another task would wait forever.

A variable with a literal initializer is plain memory.

## No `init`

Nothing runs before `main`, so no package function may be named `init`, a name that says it runs first: `a package function cannot be named init: nothing runs before main`. Give it another name and call it where it is needed, or let a package variable's initializer do the work.

## The standard streams

The standard streams are functions for the same rule, `os.Stdout()`, since a `Write` needs a `mut` and a package variable is never lent one. Each call gives a fresh handle on the descriptor, and dropping it never closes the stream.
