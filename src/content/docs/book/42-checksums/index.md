---
title: "42. Checksums: hash/crc32 and hash/fnv"
description: "A checksum is a short number computed from bytes, which changes when the bytes do."
---
A checksum is a short number computed from bytes, which changes when the bytes do. A file format carries one to tell a reader its bytes arrived as written; a network protocol carries one in every packet; a program keeps one to tell whether a block changed since it last looked. Two packages compute them: `hash/crc32`, the 32-bit cyclic redundancy check formats and protocols name, and `hash/fnv`, the quick FNV-1a hash of a key or a block.

Neither is a defence against someone who changes the bytes on purpose: anyone can compute a new checksum to match. A password, a signature or anything an attacker would profit from forging needs a hash of cryptography, which lives in a library outside the standard library. A secret key or token comes from `crypto/rand` (chapter 20).
