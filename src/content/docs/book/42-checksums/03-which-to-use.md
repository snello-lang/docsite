---
title: "42.3. Which to use"
description: "Which checksum to use: the one a format names, CRC-32 by Castagnoli for your own, fnv.Sum64 for a stable key, and cryptography against forgery."
---
Choose by what the checksum is for:

| You need | Use |
|---|---|
| the checksum a format or a protocol names | the one it names |
| a checksum of your own, to tell whether bytes changed by accident | `crc32.Checksum` with `Castagnoli` |
| a quick hash that must be stable everywhere, for a key in your own file or table | `fnv.Sum64` |
| anything an attacker must not forge | a hash of cryptography, from a library outside the standard library, never one of these |

`Castagnoli` is the stronger of the two polynomials: it catches more patterns of changed bits in a block of the sizes formats use. It is as fast as IEEE on arm64, and close to it on x86-64.
