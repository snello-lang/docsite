---
title: "49.7. Fast loops"
description: "A loop of vectors runs as fast as the processor allows when it follows three rules:"
---
A loop of vectors runs as fast as the processor allows when it follows three rules:

- **One window a step.** A step that loads several vectors slices its window once, `window := data[at:at+64]`, and loads from it at fixed places, `Load(window, 16)`. The window's one check of bounds then stands for every load's, where four loads from `data` would check four times.
- **One test a step.** A step of several vectors joins their masks, `a.Or(b).Or(c).Or(d).Any()`, and looks at each mask only once the join says one is true. Most steps find nothing, and each of those is a few instructions.
- **Half vectors for short runs.** A run of 8 to 15 bytes is two half vectors, not a loop.

The byte search written by these rules, 128 bytes a step, finds a byte at the end of 64 KB in 0.73 µs on the same machine, where the C library's `memchr` takes 1.35 and Go's `bytes.IndexByte` 1.0.

Every method of a vector is written into the function that calls it, in a build for a debugger too, so a vector stays in a register and a debug build of a vector loop is not slower than it must be.
