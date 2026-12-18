---
title: "42. Checksums: hash/crc32 and hash/fnv"
description: "Checksums with hash/crc32 and hash/fnv: what each computes, how to check a stream, and which to use for a format, a key or a block of your own."
---
A checksum is a short number computed from bytes, which changes when the bytes do. Programs carry them in three places:

- a file format carries one to tell a reader its bytes arrived as written;
- a network protocol carries one in every packet;
- a program keeps one to tell whether a block changed since it last looked.

Two packages compute them:

- `hash/crc32`, the 32-bit cyclic redundancy check that formats and protocols name;
- `hash/fnv`, the quick FNV-1a hash of a key or a block.

This chapter shows how to compute each, over bytes at hand or over a stream, and which to use.

Neither is a defence against someone who changes the bytes on purpose: anyone can compute a new checksum to match. A password, a signature, or anything an attacker would profit from forging needs a hash of cryptography, which lives in a library outside the standard library. A secret key or token comes from [crypto/rand](/book/20-numbers/06-cryptorand-random-bytes-for-secrets/).

The reasoning behind both packages is in the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md).
