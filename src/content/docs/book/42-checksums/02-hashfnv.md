---
title: "42.2. hash/fnv"
description: "hash/fnv computes FNV-1a, a quick hash that is the same in every program and on every machine, of bytes at hand or over a stream."
---
FNV-1a, by Fowler, Noll and Vo, is a hash of one multiply and one exclusive or a byte. It is short, quick on short keys, and named by formats and protocols that want a hash and no table.

```snello title="fnv.snello"
# package main
#
import "hash/fnv"

# import (
# 	"io"
# 	"strings"
# )
#
# func run() Result<(), io.Error> {
# 	key := "user:42"
# 	buckets := u64(64)
# 	file := strings.NewReader("some bytes")
bucket := fnv.Sum64(key.Bytes()) % buckets
h := fnv.New32()
io.Copy(mut h, mut file)?
fingerprint := h.Sum32()
# 	_ = bucket
# 	_ = fingerprint
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("hash")
# }
```

| Function | What it gives |
|---|---|
| `Sum32(data)`, `Sum64(data)` | the hash of bytes at hand |
| `New32()`, `New64()` | a `Hash32` or a `Hash64`: an `io.Writer` with `Sum32` or `Sum64`, and `Reset`, as a `Digest` is |

## FNV and a map

A map does not use FNV. It hashes its keys with a keyed hash of its own, which an attacker who chooses the keys cannot steer.

FNV is for a hash that must be the same in every program and on every machine: a bucket in a file, or a name that two programs must agree on.
