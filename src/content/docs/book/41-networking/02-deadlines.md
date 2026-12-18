---
title: "41.2. Deadlines"
description: "A server must not let a client that stops sending hold its task for ever."
---
A server must not let a client that stops sending hold its task for ever. A deadline is a point in time after which a read or a write that has not finished fails instead of waiting, with an `io.Error` of Kind `io.TimedOut`, `read tcp 127.0.0.1:50338->127.0.0.1:8080: i/o timeout`. It holds for every read and write from when it is set until it is moved, so one deadline bounds a whole request however many reads it takes, and a server sets one per request:

```snello ignore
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
```

`SetDeadline` sets the reads' and the writes' together, `SetReadDeadline` and `SetWriteDeadline` one of them, and a `Listener`'s `SetDeadline` bounds `Accept`. The zero `Time`, `time.Time{}`, clears a deadline; one that has passed fails every operation at once, even with bytes waiting, until it is set again. `DialTimeout(host, port, timeout)` gives up on a connection not made in time. A write whose deadline passes partway, or that a broken connection cuts short, has written the first `e.Written()` bytes. Every socket of the package, UDP's and Unix's too, has the same deadlines, and a task's cancel, chapter 33, ends any wait with Kind `io.Cancelled`.
