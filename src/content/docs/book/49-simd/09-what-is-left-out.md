---
title: "49.9. What is left out"
description: "What is left out, a section of 49. Vectors: simd."
---
- **Vectors wider than 128 bits.** arm64 has no wider register, so a 256-bit vector there would be two 128-bit ones. A function written over `Vector<u8, N>` will take a wider vector unchanged once there is one.
- **Integer division of lanes,** which no processor has, saturating arithmetic of 32- and 64-bit lanes, which x86-64 has no instruction for, and shifts of float lanes. A program that calls one, by its method or by `/`, is refused where it is compiled, at the line that calls it.
