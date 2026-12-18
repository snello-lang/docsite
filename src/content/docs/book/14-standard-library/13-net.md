---
title: "14.13. net"
description: "net is TCP, UDP, Unix sockets and addresses as values: a Listener and a task per connection, a read with nothing to read parking its task until the…"
---
`net` is TCP, UDP, Unix sockets and addresses as values: a `Listener` and a task per connection, a read with nothing to read parking its task until the runtime's poller wakes it, so that idle connections cost no threads. A connection is an `io.Reader` and an `io.Writer`, a socket has Go's deadlines, and a failure is an `io.Error` whose `Kind` tells a refused, reset, timed out or cancelled operation apart. Chapter 41, [Networking](/book/41-networking/), has all of it.
