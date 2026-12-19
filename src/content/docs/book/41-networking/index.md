---
title: "41. Networking"
description: "The net package: TCP servers and clients, deadlines, names, UDP, Unix sockets, IP addresses as values, and the errors a socket gives."
---
The `net` package connects programs over TCP, UDP and Unix sockets. It is written in Snello.

A network program is written as blocking code and runs as event-driven code:

- A read with nothing to read parks its task.
- The runtime's poller wakes the task when the bytes come.
- So a server is a task per connection, and ten thousand idle connections are ten thousand parked tasks and no threads.

This chapter shows how to write a TCP server and its client, and how to bound a wait with a deadline. It shows how a name is looked up, how one direction of a connection is ended, and how two tasks read and write one connection. It covers UDP and Unix sockets, IP addresses as values, the errors a socket gives, and the options a socket takes before it listens, so that you can write a server that serves many clients and a client that tells a refused dial from a timeout.

The reasoning behind the package is in the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md).
