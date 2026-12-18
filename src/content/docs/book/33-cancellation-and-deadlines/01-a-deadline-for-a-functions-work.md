---
title: "33.1. A deadline for a function's work"
description: "task.Within runs a function with a deadline that every wait in it, and every task it starts, is under, whoever wrote the code it calls."
---
`task.Within(d, body)` runs `body` with a deadline `d` from now. Every call `body` makes that waits, and every task it starts, is under that deadline, whoever wrote the function being called. When the deadline passes, each wait that is open ends, and each call that would wait after it stops at once.

`Within` returns `Some` with what `body` returned, or `None` when the body was cut short:

```snello no_run title="within.snello"
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"net"
# 	"task"
# 	"time"
# )
#
# struct Page {
# 	body string
# }
#
# func readPage(c mut net.Conn) Result<Page, io.Error> {
# 	b := io.ReadAll(mut c)?
# 	return Ok(Page{body: string(b)})
# }
#
# func main() {
# 	host := "example.com"
# 	request := "GET / HTTP/1.0\r\n\r\n"
page := task.Within(2 * time.Second, func() Result<Page, io.Error> {
	c := net.Dial(host, 443)?       // the dial, the write and the read share the two seconds
	c.WriteString(request)?
	return readPage(mut c)          // readPage was written with no word of deadlines
}) ?? Err(io.NewError("get", host, "timed out", io.TimedOut))
# 	match page {
# 		Ok(p) => fmt.Println(len(p.body)),
# 		Err(e) => fmt.Println(e),
# 	}
# }
```

A value the body returns after it was cut short is dropped, and `None` comes back instead. So a total summed from a channel the deadline ended early is never taken for the whole one. A body that wants the partial value anyway keeps it where it can reach it, in a variable outside the closure.

A deadline only narrows:

- `task.Within(10 * time.Second, ...)` inside a body with one second left still has one second. No call widens a deadline it inherited.
- A `d` of zero or less has passed already: the body runs, every wait in it stops at once, and its value is dropped.
