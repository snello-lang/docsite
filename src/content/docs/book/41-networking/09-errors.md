---
title: "41.9. Errors"
description: "A socket's failure is an io.Error that names the operation, the network and the address, and whose Kind a program matches on."
---
A failure of a socket is an `io.Error`. Its message names the operation, the network and the address, then the system call and the system's reason:

```text
dial tcp 127.0.0.1:1: connect: connection refused
```

Its `Kind` is what a program matches on:

| Kind | Failure |
|---|---|
| `io.Refused` | a refused dial |
| `io.Reset` | a reset or broken connection |
| `io.TimedOut` | a deadline passed |
| `io.Cancelled` | the task's cancel |
| `io.NotExist` | a name with no address, or a service the services file lacks |
| `io.Other` | the rest |
