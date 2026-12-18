---
title: "41.2. Deadlines"
description: "A deadline makes a read or a write that has not finished by a point in time fail, so a client that stops sending cannot hold a server's task for ever."
---
A server must not let a client that stops sending hold its task for ever. A deadline is a point in time after which a read or a write that has not finished fails instead of waiting. It fails with an `io.Error` of Kind `io.TimedOut`:

```text
read tcp 127.0.0.1:50338->127.0.0.1:8080: i/o timeout
```

A deadline holds for every read and write from when it is set until it is moved. So one deadline bounds a whole request, however many reads it takes, and a server sets one per request:

```snello no_run title="echo.snello"
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"net"
# 	"time"
# )
#
func serve(c net.Conn) {
	buf := make([]byte, 4096)
	for {
		c.SetReadDeadline(time.Now().Add(30 * time.Second)).Expect("deadline")
		n := match c.Read(mut buf) {
			Ok(n) => n,
			Err(e) => {
				if e.Kind() == io.TimedOut {
					fmt.Println("idle client dropped")
				}
				return
			},
		}
		if n == 0 {
			return // the client closed its side
		}
		c.Write(buf[0:n]).Expect("echo")
	}
}
#
# func main() {
# 	l := net.Listen("127.0.0.1", 8080).Expect("listen")
# 	for {
# 		c := l.Accept().Expect("accept")
# 		spawn serve(c)
# 	}
# }
```

## Setting and clearing a deadline

| Call | Bounds |
|---|---|
| `SetDeadline(t)` | the reads and the writes together |
| `SetReadDeadline(t)` | the reads |
| `SetWriteDeadline(t)` | the writes |
| a `Listener`'s `SetDeadline(t)` | `Accept` |
| `DialTimeout(host, port, timeout)` | the dial: it gives up on a connection not made in time |

- The zero `Time`, `time.Time{}`, clears a deadline.
- A deadline that has passed fails every operation at once, even with bytes waiting, until it is set again.
- A write whose deadline passes partway, or that a broken connection cuts short, has written the first `e.Written()` bytes.
- Every socket of the package has the same deadlines, UDP's and Unix's too.
- A cancel of the task ends any wait with Kind `io.Cancelled`, as [What a cancelled call does](/book/33-cancellation-and-deadlines/03-what-a-cancelled-call-does/) shows.
