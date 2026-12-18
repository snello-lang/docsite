---
title: "49.8. Processors"
description: "Every simd operation runs on arm64 and x86-64 and gives the same lanes on each; x86-64 programs are built for x86-64-v2."
---
Every operation runs on every processor Snello builds for. It gives the same lanes for the same inputs on each, with one exception: which of `0.0` and `-0.0` the least or the greatest of float lanes is.

- **arm64**: NEON's 128-bit registers, which every 64-bit Arm processor has, Apple's among them. `Shuffle` is one instruction, `tbl`.
- **x86-64**: Snello builds every program for x86-64 at the level called x86-64-v2. Intel's processors have had it since 2008 and AMD's since 2011, their low-power ones since 2013, and Windows 11 requires it from version 24H2. A program does not start on an older processor. `Shuffle` is two instructions there.
