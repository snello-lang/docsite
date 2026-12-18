---
title: "41.1. A TCP server and its client"
description: "Listen opens a Listener on a host and a port, Accept waits for the next connection, and Dial makes one."
---
`Listen` opens a `Listener` on a host and a port, `Accept` waits for the next connection, and `Dial` makes one. A `Conn` is an `io.Reader` and an `io.Writer`, so `bufio` and `io.Copy` work over it as over a file, and it closes when it goes out of scope:

```snello ignore
l := net.Listen("127.0.0.1", 8080)?
for {
	c := l.Accept()?
	spawn serve(c)
}
```

```snello ignore
c := net.Dial("127.0.0.1", 8080)?
c.WriteString("hello\n")?
```

A port of 0 asks the system for a free one, which `l.Port()` reports. `Listen("", port)` listens on every address of both families where the system has IPv6, `Listen("0.0.0.0", port)` on every IPv4 address alone, and `Listen("::", port)` on both, an IPv4 client printing as IPv4, `127.0.0.1:50338`. `l.Addr()`, `c.LocalAddr()` and `c.RemoteAddr()` lend the addresses as strings, an IPv6 one in brackets, `"[::1]:8080"`.
