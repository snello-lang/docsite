---
title: "41.9. Errors"
description: "A failure of a socket is an io.Error that names the operation, the network and the address, then the system call and the system's reason, dial tcp…"
---
A failure of a socket is an `io.Error` that names the operation, the network and the address, then the system call and the system's reason, `dial tcp 127.0.0.1:1: connect: connection refused`. Its `Kind` is what a program matches on: `io.Refused` for a refused dial, `io.Reset` for a reset or broken connection, `io.TimedOut` for a deadline passed, `io.Cancelled` for the task's cancel, `io.NotExist` for a name with no address or a service the services file lacks, and `io.Other` for the rest.
