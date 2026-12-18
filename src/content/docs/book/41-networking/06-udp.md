---
title: "41.6. UDP"
description: "A UDPConn is a UDP socket."
---
A `UDPConn` is a UDP socket. `ListenUDP` binds one to a host and a port and reads any peer's datagrams; `ReadFrom` gives the length and the sender, and `WriteTo` answers it:

```snello ignore
c := net.ListenUDP("127.0.0.1", 5353)?
buf := make([]byte, 1500)
for {
	n, from := c.ReadFrom(mut buf)?
	c.WriteTo(buf[:n], from)?
}
```

`DialUDP` connects one to a single peer: `Read` and `Write` then take and give that peer's datagrams, as an `io.Reader` and an `io.Writer`, and the system drops any other's. No datagram is sent by the dial, so a peer that does not listen is learned at a read, an Error of Kind `io.Refused` where the system reports it:

```snello ignore
c := net.DialUDP("127.0.0.1", 5353)?
c.Write(query)?
n := c.Read(mut buf)?
```

A datagram is read whole, or cut to the buffer given, the rest dropped, as every system cuts it. `LocalAddr` is the address the socket is bound to, with the port the system picked, and `RemoteAddr` the peer, `None` for a socket `ListenUDP` made. `SetBroadcast(true)` lets the socket send to a broadcast address and `SetTTL(hops)` sets how far its datagrams go. `JoinGroup(group, iface)` makes it a member of a multicast group on the interface named, or on the one the system picks for `""`, until `LeaveGroup` or the socket's close; macOS cannot leave an IPv6 group with no interface named, so a program there names it, or closes the socket; `SetMulticastTTL` and `SetMulticastLoopback` set how far the socket's own multicast datagrams go and whether they come back to this machine:

```snello ignore
c := net.ListenUDP("", 5353)?
c.JoinGroup(net.ParseAddr("224.0.0.251")?, "")?
```
