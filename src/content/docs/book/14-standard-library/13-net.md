---
title: "14.13. net"
description: "The net package: TCP, UDP and Unix sockets, with a task per connection and idle connections that cost no threads."
---
`net` is TCP, UDP, Unix sockets and addresses as values.

- A program has a `Listener` and a task per connection.
- A read with nothing to read parks its task until the runtime's poller wakes it, so idle connections cost no threads.
- A connection is an `io.Reader` and an `io.Writer`, and a socket has Go's deadlines.
- A failure is an `io.Error` whose `Kind` tells a refused, reset, timed out or cancelled operation apart.

[Networking](/book/41-networking/) has all of it.
