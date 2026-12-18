---
title: "23.4. No zero value"
description: "Why a struct with a default has no zero value, what the compiler refuses because of it, and what to write instead."
---
A struct with a field that declares a default has no zero value. A zero would fill the fields with zeros, past the defaults the type declared: `var o os.OpenOptions` would open nothing for reading, while every literal reads.

The places that would make such a zero are refused, as for any type without a zero value:

| Refused | The message | Write instead |
|---|---|---|
| `var o os.OpenOptions` | `cannot declare o without a value: os.OpenOptions declares defaults, which a zero value would skip; write o := os.OpenOptions{}` | `o := os.OpenOptions{}` |
| `make([]Server, n)` | `make cannot fill a []Server: Server has no zero value; use make([]Server, 0, n) and Push` | `make([]Server, 0, n)`, then `Push` |
| `print(m[k])`, the map's values `Server` | `cannot read m[k]: Server has no zero value for a key the map does not hold; use m.Get(k)` | `m.Get(k)` |
| `take(mut c.server)` | `cannot take c.server: Server has no zero value to leave behind; replace(mut c.server, value) leaves value in its place` | `replace(mut c.server, Server{})` |

`T{}` is the value with every default. The message for a declaration offers it when it builds the value.

A type that holds such a struct has no zero value either, as a type that holds a pointer has none. A literal of it names that field, since a field is never filled with another type's defaults: `Holds{d: Def{}}`, not `Holds{}`.

`Server?`, `[]Server` and `map[string]Server` still have a zero value: `None`, and empty.

A type declared over such a struct, `type Local Server`, shares its defaults. So the two convert to each other, as any declared type and its underlying type do.

The rule only refuses. Every program the compiler accepted before defaults existed still means what it meant.
