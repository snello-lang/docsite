---
title: "41.8. Addresses as values"
description: "An Addr is an IP address as a value, IPv4 or IPv6, with an IPv6 address's zone, the interface a link-local address is on."
---
An `Addr` is an IP address as a value, IPv4 or IPv6, with an IPv6 address's zone, the interface a link-local address is on. It is copied like an integer, compared with `==`, ordered and a map's key, and its zero value is `0.0.0.0`, a real address, so an `Addr` is always one. `ParseAddr` reads one and `String` writes it back in its canonical text, an IPv6 address by RFC 5952, lower case, no leading zeros and its longest run of zero groups as `::`: A zone is an interface's name, `en0`, or its index in digits, `fe80::1%3`: the name is tried first. The system is asked which interface a zone is when a socket first uses it, and its answer is kept for a minute, so an interface that changes is seen within that time; an address a datagram came from is named as the system names its interface.

```snello ignore
a := net.ParseAddr("2001:0db8:0000:0000:0000:0000:0000:0001")?
fmt.Println(a) // 2001:db8::1
b := net.ParseAddr("fe80::1%en0")?
fmt.Println(b.Is6(), b.Zone()) // true en0
```

`AddrFrom4` and `AddrFrom16` make one from its bytes, `As4` and `As16` give them back, `As4` `None` for an IPv6 address. An IPv4 address mapped into IPv6, `::ffff:192.0.2.1`, is an IPv6 address, which `Is4In6` tells and `Unmap` turns into the IPv4 one. `WithZone` gives the address on another interface. `IsLoopback`, `IsMulticast`, `IsPrivate`, `IsLinkLocalUnicast`, `IsGlobalUnicast` and `IsUnspecified` tell the classes apart, a mapped address read as the IPv4 one it holds. `IPv4Unspecified()` and `IPv6Unspecified()` are `0.0.0.0` and `::`. Addresses sort IPv4 first, then by the address, then by the zone's name.

An `AddrPort` is an address and a port, which `ParseAddrPort` reads, `192.0.2.1:80` or `[2001:db8::1]:80`, `AddrPortFrom` makes, and `UDPConn`'s `ReadFrom` and `WriteTo` take. `SplitHostPort` cuts a `host:port` text in two, giving views of its argument, the host without its brackets and the port as text, since it may be a service's name; `JoinHostPort` puts them back together:

```snello ignore
host, port := net.SplitHostPort("[::1]:8080")? // "::1", "8080"
net.JoinHostPort("::1", "8080")              // "[::1]:8080"
```

A text that is not an address is an `AddrError`, which says what is wrong with it: `ParseAddr("1.2.3.256"): IPv4 field has value >255`.
