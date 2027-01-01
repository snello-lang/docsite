---
title: "41.8. Addresses as values"
description: "An Addr is an IP address as a value, IPv4 or IPv6 with its zone; an AddrPort adds a port, and SplitHostPort and JoinHostPort cut and join host:port text."
---
An `Addr` is an IP address as a value, IPv4 or IPv6. An IPv6 address may carry a zone: the interface a link-local address is on.

An `Addr`:

- is copied like an integer, compared with `==`, ordered, and a map's key;
- has the zero value `0.0.0.0`, a real address, so an `Addr` is always one.

`ParseAddr` reads one. `String` writes it back in its canonical text, and so do `Println` and `%v`, for an `AddrPort` too. An IPv6 address is written by RFC 5952: lower case, no leading zeros, and its longest run of zero groups as `::`.

```snello title="addr.snello"
# package main
#
# import (
# 	"fmt"
# 	"net"
# )
#
# func run() Result<(), net.AddrError> {
a := net.ParseAddr("2001:0db8:0000:0000:0000:0000:0000:0001")?
fmt.Println(a) // 2001:db8::1
b := net.ParseAddr("fe80::1%en0")?
fmt.Println(b.Is6(), b.Zone()) // true en0
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("parse")
# }
```

```text
2001:db8::1
true en0
```

## Zones

A zone is an interface's name, `en0`, or its index in digits, `fe80::1%3`. The name is tried first.

The system is asked which interface a zone is when a socket first uses it. Its answer is kept for a minute, so an interface that changes is seen within that time. An address a datagram came from is named as the system names its interface.

## The methods

| Method | What it does |
|---|---|
| `AddrFrom4`, `AddrFrom16` | make an address from its bytes |
| `As4`, `As16` | give the bytes back; `As4` is `None` for an IPv6 address |
| `Is4In6` | tells an IPv4 address mapped into IPv6, `::ffff:192.0.2.1`, which is an IPv6 address |
| `Unmap` | turns a mapped address into the IPv4 one |
| `WithZone` | gives the address on another interface |
| `IsLoopback`, `IsMulticast`, `IsPrivate`, `IsLinkLocalUnicast`, `IsGlobalUnicast`, `IsUnspecified` | tell the classes apart, a mapped address read as the IPv4 one it holds |
| `IPv4Unspecified()`, `IPv6Unspecified()` | `0.0.0.0` and `::` |

Addresses sort IPv4 first, then by the address, then by the zone's name.

## An address and a port

An `AddrPort` is an address and a port:

- `ParseAddrPort` reads one, `192.0.2.1:80` or `[2001:db8::1]:80`;
- `AddrPortFrom` makes one;
- `UDPConn`'s `ReadFrom` and `WriteTo` take one.

`SplitHostPort` cuts a `host:port` text in two. It gives views of its argument: the host without its brackets, and the port as text, since the port may be a service's name. `JoinHostPort` puts them back together:

```snello title="hostport.snello"
# package main
#
# import "net"
#
# func run() Result<(), net.AddrError> {
host, port := net.SplitHostPort("[::1]:8080")? // "::1", "8080"
net.JoinHostPort("::1", "8080")              // "[::1]:8080"
# 	_ = host
# 	_ = port
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("split")
# }
```

A text that is not an address is an `AddrError`, which says what is wrong with it:

```text
ParseAddr("1.2.3.256"): IPv4 field has value >255
```
