---
title: "49.8. Processors"
description: "Every operation runs on every processor Snello builds for, and gives the same lanes for the same inputs on each, but for which of 0.0 and -0.0 the least or…"
---
Every operation runs on every processor Snello builds for, and gives the same lanes for the same inputs on each, but for which of `0.0` and `-0.0` the least or the greatest of float lanes is:

- **arm64**, every Apple processor and almost every Linux and Windows machine: NEON's 128-bit registers. `Shuffle` is one instruction, `tbl`.
- **x86-64**: Snello builds every program for x86-64 at the level called x86-64-v2, which Intel's processors have had since 2008 and AMD's since 2011, their low-power ones since 2013, and which Windows 11 requires. A program does not start on an older one. `Shuffle` is two instructions there.
