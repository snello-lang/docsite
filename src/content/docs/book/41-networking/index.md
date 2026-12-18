---
title: "41. Networking"
description: "The design is the net package of The standard library."
---
The design is the `net` package of [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md). The package is [`std/net/`](https://github.com/snello-lang/snello/tree/main/std/net), written in Snello: TCP in `net.snello`, addresses as values in `addr.snello`, service names in `port.snello`, UDP, Unix sockets and a connection's options in `socket.snello`, each system's constants in `socket_darwin.snello`, `socket_linux.snello` and `socket_windows.snello`. The runtime's side is the poller and the sockets in [`runtime/c/net.c`](https://github.com/snello-lang/snello/blob/main/runtime/c/net.c) and the names looked up in [`runtime/c/lookup.c`](https://github.com/snello-lang/snello/blob/main/runtime/c/lookup.c).

A network program is written as blocking code and runs as event-driven code. A read with nothing to read parks its task, and the runtime's poller wakes it when the bytes come, so a server is a task per connection, and ten thousand idle connections are ten thousand parked tasks and no threads.
