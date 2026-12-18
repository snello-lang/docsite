---
title: "B.22. Chapter 42: Checksums"
description: "How Snello's hash/crc32 and hash/fnv compare with Go's: the same checksums, a polynomial in place of a table, and FNV-1a alone."
---
This page maps [Checksums](/book/42-checksums/) onto Go. The checksums themselves are unchanged: every CRC-32 and FNV-1a value is the one Go's packages give for the same bytes and polynomial.

| In Go | In Snello |
|---|---|
| `crc32.MakeTable(crc32.Castagnoli)`, then `crc32.Checksum(data, table)` | `crc32.Checksum(data, crc32.Castagnoli)`: a `Polynomial`, `IEEE` or `Castagnoli`, and no table to make ([hash/crc32](/book/42-checksums/01-hashcrc32/)) |
| `crc32.MakeTable(crc32.Koopman)`, or any polynomial | IEEE and Castagnoli alone, the two that formats carry |
| `crc32.New(table)` returns a `hash.Hash32` | `crc32.New(polynomial)` returns a `Digest`, a value with `Write`, `Sum32` and `Reset`. There is no `hash` package and no `Sum(b)` |
| `crc32` on arm64 runs one chain of the CRC instructions | Three chains side by side, from 504 bytes on: about three times as fast, on an Apple M1 |
| `fnv.New32a()` and `New64a()`; FNV-1 as `New32()` and `New64()`; and 128-bit hashes | `fnv.New32()` and `fnv.New64()`, which are FNV-1a. There is no FNV-1 and no 128-bit hash ([hash/fnv](/book/42-checksums/02-hashfnv/)) |
| No one-call FNV function | `fnv.Sum32(data)` and `fnv.Sum64(data)` |
