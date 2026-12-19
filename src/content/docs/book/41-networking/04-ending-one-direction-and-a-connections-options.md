---
title: "41.4. Ending one direction, and a connection's options"
description: "CloseWrite and CloseRead end one direction of a connection; SetNoDelay and SetKeepAlive set how it sends and how a vanished peer is found."
---
`CloseWrite` ends a connection's writes while it still reads. The other side reads the end once it has read what came before. This is how a client says its request is whole:

```snello title="request.snello"
# package main
#
# import (
# 	"io"
# 	"net"
# )
#
# func answer(l net.Listener) {
# 	c := l.Accept().Expect("accept")
# 	question := io.ReadAll(mut c).Expect("read")
# 	c.Write(ref question).Expect("write")
# }
#
# func run() Result<(), io.Error> {
# 	l := net.Listen("127.0.0.1", 0)?
# 	c := net.Dial("127.0.0.1", l.Port())?
# 	spawn answer(l)
# 	request := "GET /\n"
c.WriteString(request)?
c.CloseWrite()?
reply := io.ReadAll(mut c)?
# 	_ = reply
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("request")
# }
```

`CloseRead` ends a connection's reads, which then return 0 at once.

## Options

| Call | What it does |
|---|---|
| `SetNoDelay(true)` | sends a small write at once; every TCP connection starts this way |
| `SetNoDelay(false)` | gathers small writes into fewer packets |
| `SetKeepAlive(Some(30 * time.Second))` | has the system probe a connection idle for thirty seconds, and every thirty after, so that a peer gone without a word is found |
| `SetKeepAlive(None)` | stops the probes |
| `SetReadBuffer(1 << 20)` | has the system hold up to a megabyte of what has come and is not read yet; Linux doubles the size for its own bookkeeping |
| `SetWriteBuffer(1 << 20)` | has the system hold up to a megabyte of what is written and not sent yet |

A `UDPConn` has `SetReadBuffer` and `SetWriteBuffer` too. A size below zero or past 2^31 - 1 is an invalid argument. The sizes a listener's connections start with are set before it listens, in [Options set before listening](/book/41-networking/10-options-before-listening/).
