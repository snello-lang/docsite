---
title: "15.3. A handle"
description: "How a package holds what a C library hands back, as an int wrapped in a struct whose Drop gives it back."
---
A C library may hand back something it owns that the program must give back later: a database connection, a file of its own format, a parser. It crosses as an `int`, the pointer's value, which Snello never reads. The package wraps it in a struct with a `Drop` method, so that dropping the struct gives the thing back:

```snello ignore
struct Tally impl Drop { handle int }

func (t mut Tally) Drop() { release(t.handle) }

func (t mut Tally) Add(n int) int { return add(t.handle, n) }

func Open(start int) *Tally { return &Tally{handle: open(start)} }
```

The struct is made and freed by the program as any value is, and [the rules of ownership](/book/05-ownership/01-the-model-in-three-rules/) hold: a `Tally` has one owner, and where that owner dies the counter is released. The program sees it:

```snello ignore
{
	t := tally.Open(40)
	fmt.Println(t.Add(2), t.Count(), tally.Live())   // 42 42 1
}
fmt.Println(tally.Live())                            // 0
```
