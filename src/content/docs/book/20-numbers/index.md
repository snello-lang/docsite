---
title: "20. Numbers: math, math/bits, math/rand and crypto/rand"
description: "The math functions and limits, the bit operations of math/bits, repeatable and unpredictable random numbers, and random bytes for secrets."
---
Four packages work on numbers:

| Package | What it does |
|---|---|
| `math` | the functions and constants of floating-point arithmetic, and the limits of the number types |
| `math/bits` | counts and moves the bits of an unsigned integer |
| `math/rand` | draws random numbers |
| `crypto/rand` | draws the random bytes of a secret |

This chapter shows each package, and when to use a seeded generator, the package's own random numbers, or `crypto/rand`.

No function in these packages panics on a mistake of its caller's. Every function of `math` and `math/bits` has an answer for every argument, and a random number asked for below a bound that leaves none is `None`.

[`examples/numbers/`](https://github.com/snello-lang/snello/tree/main/examples/numbers), in Snello's repository, runs every name in this chapter on a fixed input.
