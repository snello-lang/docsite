---
title: "41.1. A TCP server and its client"
description: "Listen opens a Listener on a host and a port, Accept waits for the next connection, and Dial makes one."
---
A TCP server listens and accepts connections; a client dials one. Three functions do it:

- `Listen` opens a `Listener` on a host and a port.
- `Accept` waits for the next connection.
- `Dial` makes a connection.

A `Conn` is an `io.Reader` and an `io.Writer`, so `bufio` and `io.Copy` work over it as over a file. It closes when it goes out of scope.

A server accepts each connection and serves it in a task of its own:

```snello no_run title="server.snello"
# package main
#
# import (
# 	"io"
# 	"net"
# )
#
# func serve(c net.Conn) {
# 	_ = c
# }
#
# func run() Result<(), io.Error> {
l := net.Listen("127.0.0.1", 8080)?
for {
	c := l.Accept()?
	spawn serve(c)
}
# }
#
# func main() {
# 	run().Expect("serve")
# }
```

A client dials the server and writes to the connection:

```snello no_run title="client.snello"
# package main
#
# import (
# 	"io"
# 	"net"
# )
#
# func run() Result<(), io.Error> {
c := net.Dial("127.0.0.1", 8080)?
c.WriteString("hello\n")?
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("dial")
# }
```

## The host and the port

A port of 0 asks the system for a free one, which `l.Port()` reports. The host says which of the machine's addresses the server listens on:

| Host | Listens on |
|---|---|
| `""` | every address of both families, where the system has IPv6 |
| `"0.0.0.0"` | every IPv4 address alone |
| `"::"` | every address of both families; an IPv4 client prints as IPv4, `127.0.0.1:50338` |

`l.Addr()`, `c.LocalAddr()` and `c.RemoteAddr()` lend the addresses as strings. An IPv6 address is in brackets, `"[::1]:8080"`.
