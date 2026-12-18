---
title: "41.7. Unix sockets"
description: "A Unix socket is a connection between programs on one machine, named by a path."
---
A Unix socket is a connection between programs on one machine, named by a path. `ListenUnix` gives a `UnixListener`, whose `Accept` gives a `Conn`, and `DialUnix` connects to one; the `Conn` is the same type TCP's is, with its deadlines and `CloseWrite`, and its messages name the network, `read unix /tmp/app.sock: ...`:

```snello ignore
l := net.ListenUnix("/tmp/app.sock")?
c := l.Accept()?
```

```snello ignore
c := net.DialUnix("/tmp/app.sock")?
```

The listener's `Drop` removes its file, so a server started again listens at the same path. On Linux a path that starts with `@` is a name in the abstract namespace, which no file holds. A path taken already, or one too long for the system's address, is an Error. Datagrams over a Unix socket are left out, since Windows has none; UDP on the loopback address serves the need.
