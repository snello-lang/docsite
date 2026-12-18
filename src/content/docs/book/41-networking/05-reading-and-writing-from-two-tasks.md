---
title: "41.5. Reading and writing from two tasks"
description: "Split takes a connection and gives its reading half and its writing half, each with its own owner, so one task reads while others write."
---
A `Conn` has one owner, so one task reads it and writes it. Some servers need more. A server that pushes messages to its subscribers writes to a client while the client goes on sending. It needs a task waiting on the client's commands while other tasks write to the client.

`Split` takes the connection and gives its two halves, each with its own owner:

```snello title="split.snello"
# package main
#
# import (
# 	"net"
# 	"sync"
# )
#
# func readCommands(reader net.ConnReader) {
# 	buf := make([]byte, 512)
# 	for {
# 		n := reader.Read(mut buf) ?? return
# 		if n == 0 {
# 			return
# 		}
# 	}
# }
#
# func main() {
# 	listener := net.Listen("127.0.0.1", 0).Expect("listen")
# 	client := net.Dial("127.0.0.1", listener.Port()).Expect("dial")
# 	conn := listener.Accept().Expect("accept")
# 	subscribers := sync.NewMutex(make([]net.ConnWriter, 0))
reader, writer := conn.Split()
spawn readCommands(reader)
subscribers.Lock().Get().Push(writer)
# 	_ = client
# }
```

Each half has its own methods:

| Half | Methods |
|---|---|
| `ConnReader` | `Read`, `SetReadDeadline`, `CloseRead`, `LocalAddr`, `RemoteAddr` |
| `ConnWriter` | `Write`, `WriteString`, `SetWriteDeadline`, `CloseWrite`, `SetNoDelay`, `LocalAddr`, `RemoteAddr` |

- A task waiting in a read of the reader holds up no write of the writer.
- Each half's deadline bounds its own direction alone.
- Each half can be moved into another task, or kept in a lock that several tasks write through.

## When the connection closes

The connection closes when both halves are gone, whichever goes last. The client reads no end while either half is left.

A half has no `Close`: closing the connection under the other half would end that half's work without its owner's word. Instead:

- `CloseWrite` on the writer ends what the other side reads, while the reader reads on;
- `CloseRead` on the reader ends its reads.

A Unix socket's connection splits the same way.
