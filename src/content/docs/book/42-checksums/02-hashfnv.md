---
title: "42.2. hash/fnv"
description: "FNV-1a, by Fowler, Noll and Vo, is a hash of one multiply and one exclusive or a byte: short, quick on short keys, and named by formats and protocols that…"
---
```snello ignore
import "hash/fnv"

bucket := fnv.Sum64(key.Bytes()) % buckets
h := fnv.New32()
io.Copy(mut h, mut file)?
fingerprint := h.Sum32()
```

FNV-1a, by Fowler, Noll and Vo, is a hash of one multiply and one exclusive or a byte: short, quick on short keys, and named by formats and protocols that want a hash and no table. `Sum32` and `Sum64` hash bytes at hand; `New32` and `New64` give a `Hash32` or a `Hash64`, an `io.Writer` with `Sum32` or `Sum64` and `Reset`, as a `Digest` is.

A map does not use FNV: it hashes its keys with a keyed hash of its own, which an attacker who chooses the keys cannot steer. FNV is for a hash that must be the same in every program and on every machine, a bucket in a file or a name that two programs must agree on.
