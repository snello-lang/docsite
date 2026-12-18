---
title: "48.8. What it costs"
description: "A length is a constant of each instance, like a type argument: Ring<byte, 16> and Ring<byte, 64> are two types, and their methods two sets of functions,…"
---
A length is a constant of each instance, like a type argument: `Ring<byte, 16>` and `Ring<byte, 64>` are two types, and their methods two sets of functions, each compiled with its length in place, so `i % N` divides by a constant and a loop to `N` runs a known count. Each length a program uses makes one more copy of the code, as each type argument does.

Nothing is allocated for an array a length sizes: it lives where its owner lives, in a frame or inside a struct. The stack analysis sizes a task that holds one as it sizes one holding any array.
