---
title: "46.5. What a hash is not for"
description: "A maphash hash is new on every run, so it is never stored or sent, and it is neither a checksum nor proof that two keys are equal."
---
A seed is new on every run, so a hash means something only inside the run that computed it:

- **Never store a hash or send it to another program.** The next run hashes the same key differently. A file format or a protocol that names a hash wants one that is the same everywhere: `hash/fnv` or `hash/crc32` (see [Checksums](/book/42-checksums/)).
- **A hash is not a checksum or a signature.** It says nothing about whether bytes were changed on purpose; that needs a hash of cryptography.
- **Equal hashes do not mean equal keys.** Two different keys can share a hash. A table compares the keys themselves once their hashes match.
