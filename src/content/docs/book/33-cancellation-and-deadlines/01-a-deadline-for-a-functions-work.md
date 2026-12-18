---
title: "33.1. A deadline for a function's work"
description: "task.Within(d, body) runs body with a deadline d from now."
---
`task.Within(d, body)` runs `body` with a deadline `d` from now. Every call `body` makes that waits, and every task it starts, is under that deadline, whoever wrote the function being called; when the deadline passes, each wait that is open ends, and each call that would wait after it stops at once. `Within` returns `Some` with what `body` returned, or `None` when the body was cut short:

```snello ignore
page := task.Within(2 * time.Second, func() Result<Page, io.Error> {
	c := net.Dial(host, 443)?       // the dial, the write and the read share the two seconds
	c.WriteString(request)?
	return readPage(mut c)          // readPage was written with no word of deadlines
}) ?? Err(io.NewError("get", host, "timed out", io.TimedOut))
```

A value the body returns after it was cut short is dropped, and `None` comes back instead: a total summed from a channel the deadline ended early is never taken for the whole one. A body that wants the partial value anyway keeps it where it can reach it, in a variable outside the closure.

A deadline only narrows. `task.Within(10 * time.Second, ...)` inside a body with one second left still has one second, and no call widens a deadline it inherited. A `d` of zero or less has passed already: the body runs, every wait in it stops at once, and its value is dropped.
