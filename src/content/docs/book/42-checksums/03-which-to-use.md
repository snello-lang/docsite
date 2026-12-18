---
title: "42.3. Which to use"
description: "Which to use, a section of 42. Checksums: hash/crc32 and hash/fnv."
---
- A format or a protocol names its checksum: use the one it names.
- A checksum of your own, to tell whether bytes changed by accident: `crc32.Checksum` with `Castagnoli`, the stronger of the two, which catches more patterns of changed bits in a block of the sizes formats use. It is as fast as IEEE on arm64 and close to it on x86-64.
- A quick hash that must be stable everywhere, for a key in your own file or table: `fnv.Sum64`.
- Anything an attacker must not forge: a hash of cryptography, from a library outside the standard library, never one of these.
