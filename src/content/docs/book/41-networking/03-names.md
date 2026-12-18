---
title: "41.3. Names"
description: "A host is an IPv4 address, \"127.0.0.1\", an IPv6 one, \"::1\", or \"fe80::1%en0\" with the interface it is on, or a name, \"example.com\"."
---
A host is an IPv4 address, `"127.0.0.1"`, an IPv6 one, `"::1"`, or `"fe80::1%en0"` with the interface it is on, or a name, `"example.com"`. A name is looked up through the system's resolver, the hosts file and then the name servers, and `Dial` tries its addresses in the order the system prefers them until one connects. `LookupHost` gives the addresses themselves:

```snello ignore
match net.LookupHost("localhost") {
	Ok(addrs) => fmt.Println(addrs), // [::1 127.0.0.1]
	Err(e) => fmt.Println(e),        // lookup nosuch.invalid: no such host
}
```

A name server that does not answer holds a lookup for seconds. The task parks meanwhile, and the lookup runs on a thread of the runtime's that does nothing else, so it holds no worker and stops no other task's sockets; `DialTimeout`'s timeout covers the lookup, `dial tcp: lookup example.com: i/o timeout`. A name with no address is an Error of Kind `io.NotExist`.

`LookupPort` reads a service's port, a number being its own port and a name read from the system's services file, `/etc/services`, or Windows' `drivers\etc\services`:

```snello ignore
port := net.LookupPort("tcp", "https")? // 443
```
