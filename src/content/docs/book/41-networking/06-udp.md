---
title: "41.6. UDP"
description: "A UDPConn is a UDP socket: ListenUDP reads any peer's datagrams, DialUDP talks to one peer, and its options cover broadcast and multicast."
---
A `UDPConn` is a UDP socket. `ListenUDP` binds one to a host and a port, and reads any peer's datagrams. `ReadFrom` gives the length and the sender, and `WriteTo` answers it:

```snello no_run title="udp-echo.snello"
# package main
#
# import (
# 	"io"
# 	"net"
# )
#
# func run() Result<(), io.Error> {
c := net.ListenUDP("127.0.0.1", 5353)?
buf := make([]byte, 1500)
for {
	n, from := c.ReadFrom(mut buf)?
	c.WriteTo(buf[:n], from)?
}
# }
#
# func main() {
# 	run().Expect("echo")
# }
```

`DialUDP` connects one to a single peer. `Read` and `Write` then take and give that peer's datagrams, as an `io.Reader` and an `io.Writer`, and the system drops any other peer's. The dial sends no datagram, so a program learns that the peer does not listen at a read: an Error of Kind `io.Refused`, where the system reports it.

```snello no_run title="udp-query.snello"
# package main
#
# import (
# 	"io"
# 	"net"
# )
#
# func run() Result<(), io.Error> {
# 	query := "ping".Bytes()
# 	buf := make([]byte, 1500)
c := net.DialUDP("127.0.0.1", 5353)?
c.Write(query)?
n := c.Read(mut buf)?
# 	_ = n
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("query")
# }
```

A datagram is read whole, or cut to the buffer given with the rest dropped, as every system cuts it.

## Addresses and options

| Method | What it does |
|---|---|
| `LocalAddr` | the address the socket is bound to, with the port the system picked |
| `RemoteAddr` | the peer, or `None` for a socket `ListenUDP` made |
| `SetBroadcast(true)` | lets the socket send to a broadcast address |
| `SetTTL(hops)` | sets how far its datagrams go |
| `JoinGroup(group, iface)` | makes it a member of a multicast group on the interface named, or on the one the system picks for `""`, until `LeaveGroup` or the socket's close |
| `SetMulticastTTL` | sets how far the socket's own multicast datagrams go |
| `SetMulticastLoopback` | sets whether they come back to this machine |

macOS cannot leave an IPv6 group with no interface named, so a program there names the interface, or closes the socket.

```snello no_run title="multicast.snello"
# package main
#
# import (
# 	"io"
# 	"net"
# )
#
# enum Failure {
# 	IO(io.Error)
# 	Address(net.AddrError)
# }
#
# func run() Result<(), Failure> {
c := net.ListenUDP("", 5353)?
c.JoinGroup(net.ParseAddr("224.0.0.251")?, "")?
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("join")
# }
```
