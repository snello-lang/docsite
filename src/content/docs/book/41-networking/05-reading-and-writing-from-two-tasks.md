---
title: "41.5. Reading and writing from two tasks"
description: "A Conn has one owner, so one task reads it and writes it."
---
A `Conn` has one owner, so one task reads it and writes it. A server that writes to a client while the client goes on sending, one that pushes messages to its subscribers, needs a task waiting on the client's commands while other tasks write to it. `Split` takes the connection and gives its two halves, each of its own owner:

```snello ignore
reader, writer := conn.Split()
spawn readCommands(reader)
subscribers.Lock().Get().Push(writer)
```

The `ConnReader` reads, with `Read`, `SetReadDeadline`, `CloseRead`, `LocalAddr` and `RemoteAddr`; the `ConnWriter` writes, with `Write`, `WriteString`, `SetWriteDeadline`, `CloseWrite`, `SetNoDelay`, `LocalAddr` and `RemoteAddr`. A task waiting in a read of the reader holds up no write of the writer, and each half's deadline bounds its own direction alone. Each half can be moved into another task, or kept in a lock that several tasks write through.

The connection closes when both halves are gone, whichever goes last: the client reads no end while either is left. A half has no `Close`, since closing the connection under the other half would end its work without its owner's word; `CloseWrite` on the writer ends what the other side reads, while the reader reads on, and `CloseRead` on the reader ends its reads. A Unix socket's connection splits the same way.
