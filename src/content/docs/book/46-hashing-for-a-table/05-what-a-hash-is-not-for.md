---
title: "46.5. What a hash is not for"
description: "A seed is new on every run, so a hash is meaningful only inside the run that computed it:"
---
A seed is new on every run, so a hash is meaningful only inside the run that computed it:

- **Never store a hash or send it to another program**, since the next run hashes the same key differently. A file format or a protocol that names a hash wants one that is the same everywhere: `hash/fnv` or `hash/crc32` (chapter 42).
- **A hash is not a checksum or a signature.** It says nothing about whether bytes were changed on purpose; that needs a hash of cryptography.
- **Equal hashes do not mean equal keys.** Two different keys can share a hash; a table compares the keys themselves once their hashes match.
