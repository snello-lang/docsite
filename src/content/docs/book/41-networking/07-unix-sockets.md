---
title: "41.7. Unix sockets"
description: "A Unix socket connects programs on one machine through a path: ListenUnix and DialUnix give the same Conn TCP does."
---
A Unix socket is a connection between programs on one machine, named by a path. `ListenUnix` gives a `UnixListener`, whose `Accept` gives a `Conn`:

```snello no_run title="unix-server.snello"
# package main
#
# import (
# 	"io"
# 	"net"
# )
#
# func run() Result<(), io.Error> {
l := net.ListenUnix("/tmp/app.sock")?
c := l.Accept()?
# 	_ = c
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("unix")
# }
```

`DialUnix` connects to one:

```snello no_run title="unix-client.snello"
# package main
#
# import (
# 	"io"
# 	"net"
# )
#
# func run() Result<(), io.Error> {
c := net.DialUnix("/tmp/app.sock")?
# 	_ = c
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("unix")
# }
```

The `Conn` is the same type TCP's is, with its deadlines and `CloseWrite`. Its messages name the network and the path. A read past its deadline on the connection `DialUnix` made says:

```text
read unix ->/tmp/app.sock: i/o timeout
```

- The listener's `Drop` removes its file, so a server started again listens at the same path.
- On Linux, a path that starts with `@` is a name in the abstract namespace, which no file holds.
- A path taken already, or one too long for the system's address, is an Error.
- Datagrams over a Unix socket are left out, since Windows has none. UDP on the loopback address serves the need.
