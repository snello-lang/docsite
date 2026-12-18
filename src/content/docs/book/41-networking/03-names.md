---
title: "41.3. Names"
description: "A host is an IP address or a name; a name is looked up through the system's resolver, and LookupHost and LookupPort give addresses and ports."
---
A host is one of these:

- an IPv4 address, `"127.0.0.1"`;
- an IPv6 address, `"::1"`, or `"fe80::1%en0"` with the interface it is on;
- a name, `"example.com"`.

A name is looked up through the system's resolver: the hosts file, then the name servers. `Dial` tries the name's addresses in the order the system prefers them, until one connects. `LookupHost` gives the addresses themselves:

```snello
# package main
#
# import (
# 	"fmt"
# 	"net"
# )
#
# func main() {
match net.LookupHost("localhost") {
	Ok(addrs) => fmt.Println(addrs), // [::1 127.0.0.1]
	Err(e) => fmt.Println(e),        // lookup nosuch.invalid: no such host
}
# }
```

A name with no address is an Error of Kind `io.NotExist`.

## A name server that does not answer

A name server that does not answer holds a lookup for seconds. Meanwhile:

- the task parks;
- the lookup runs on a thread of the runtime's that does nothing else, so it holds no worker and stops no other task's sockets.

`DialTimeout`'s timeout covers the lookup:

```text
dial tcp: lookup example.com: i/o timeout
```

## Ports by name

`LookupPort` reads a service's port. A number is its own port. A name is read from the system's services file: `/etc/services`, or `drivers\etc\services` on Windows.

```snello
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"net"
# )
#
# func run() Result<(), io.Error> {
port := net.LookupPort("tcp", "https")? // 443
# 	_ = port
# 	return Ok(())
# }
#
# func main() {
# 	match run() {
# 		Ok(_) => {},
# 		Err(e) => fmt.Println(e),
# 	}
# }
```
