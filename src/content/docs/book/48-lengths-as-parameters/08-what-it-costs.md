---
title: "48.8. What it costs"
description: "Each length a program uses compiles one more copy of the code, with the length in place, and nothing is allocated for an array it sizes."
---
A length is a constant of each instance, like a type argument:

- **Each length is its own type.** `Ring<byte, 16>` and `Ring<byte, 64>` are two types, and their methods two sets of functions.
- **Each is compiled with its length in place,** so `i % N` divides by a constant and a loop to `N` runs a known count.
- **Each length a program uses makes one more copy of the code,** as each type argument does.

Nothing is allocated for an array a length sizes: it lives where its owner lives, in a frame or inside a struct. A task that holds one gets a stack sized for it, as a task holding any array does.
