---
title: "41.4. Ending one direction, and a connection's options"
description: "CloseWrite ends a connection's writes while it still reads: the other side reads the end once it has read what came before, which is how a client says its…"
---
`CloseWrite` ends a connection's writes while it still reads: the other side reads the end once it has read what came before, which is how a client says its request is whole. `CloseRead` ends its reads, which then return 0 at once:

```snello ignore
c.WriteString(request)?
c.CloseWrite()?
reply := io.ReadAll(mut c)?
```

`SetNoDelay(true)`, as every TCP connection starts, sends a small write at once, and `SetNoDelay(false)` gathers small writes into fewer packets. `SetKeepAlive(Some(30 * time.Second))` has the system probe a connection idle for thirty seconds, and every thirty after, so that a peer gone without a word is found; `SetKeepAlive(None)` stops the probes.
