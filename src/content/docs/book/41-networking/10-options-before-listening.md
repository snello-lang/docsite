---
title: "41.10. Options set before listening"
description: "ListenOptions sets what a socket takes only before it listens: a shared port, the buffers' sizes and the backlog."
---
Some options a socket takes only before it is bound or listens. `ListenOptions` sets them, each a field you name in a literal, the rest left at the system's default, and `Listen` and `ListenUDP` open the socket with them:

```snello
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"net"
# )
#
# func run() Result<(), io.Error> {
options := net.ListenOptions{ReusePort: true, Backlog: 1024}
first := options.Listen("127.0.0.1", 0)?
second := options.Listen("127.0.0.1", first.Port())?
fmt.Println(first.Port() == second.Port())
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("listen")
# }
```

```text
true
```

| Field | What it sets |
|---|---|
| `ReusePort` | lets several sockets be bound to one port, each opened with `ReusePort`, so that each worker of a server accepts on a listener of its own |
| `ReadBuffer`, `WriteBuffer` | the buffers' sizes in bytes, which the connections a listener accepts start with; on Linux a size takes effect on them only when it is set before the socket listens |
| `Backlog` | how many connections the system keeps waiting for `Accept`: the largest the system allows when it is zero, and each system limits a larger one to its own |

`net.Listen(host, port)` is `net.ListenOptions{}.Listen(host, port)`, every field at its default.

## A shared port on each system

| System | What a shared port does |
|---|---|
| Linux | spreads the connections that come, and the datagrams, over the sockets |
| macOS | lets the sockets share the port and does not spread them: every connection may go to one of them |
| Windows | has no shared port: `Listen` with `ReusePort` fails with an `io.Error` of `Kind` `io.Unsupported` |
