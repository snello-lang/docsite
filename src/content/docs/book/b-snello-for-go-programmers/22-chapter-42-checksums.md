---
title: "B.22. Chapter 42: Checksums"
description: "Unchanged: the checksums themselves, every CRC-32 and FNV-1a value Go's packages give for the same bytes and polynomial."
---
Unchanged: the checksums themselves, every CRC-32 and FNV-1a value Go's packages give for the same bytes and polynomial.

| In Go | In Snello |
|---|---|
| `crc32.MakeTable(crc32.Castagnoli)`, then `crc32.Checksum(data, table)` | `crc32.Checksum(data, crc32.Castagnoli)`: a `Polynomial`, `IEEE` or `Castagnoli`, and no table to make |
| `crc32.MakeTable(crc32.Koopman)` or any polynomial | IEEE and Castagnoli alone, the two formats carry |
| `crc32.New(table)` returns a `hash.Hash32` | `crc32.New(polynomial)` returns a `Digest`, a value with `Write`, `Sum32` and `Reset`; no `hash` package and no `Sum(b)` |
| `fnv.New32a()`, `New64a()`, and FNV-1 as `New32()`, `New64()`, and 128-bit ones | `fnv.New32()` and `fnv.New64()`, which are FNV-1a; no FNV-1 and no 128-bit hash |
| No one-call FNV function | `fnv.Sum32(data)` and `fnv.Sum64(data)` |
| `crc32` on arm64 runs one chain of the CRC instructions | three chains side by side from 504 bytes, about three times as fast on an Apple M1 |
