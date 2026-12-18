---
title: "20.5. math/rand: the package functions"
description: "math/rand's package functions draw unpredictable numbers with no generator to make and no seed, from a ChaCha8 source on each thread."
---
`rand.Int`, `rand.IntN`, `rand.Int64`, `rand.Uint64`, `rand.Uint32`, `rand.Float64`, `rand.Float32`, `rand.NormFloat64`, `rand.ExpFloat64`, `rand.Shuffle` and `rand.Perm` are the same eleven methods as a `Rand`'s, with no generator to make and no seed:

```snello title="unseeded.snello"
# package main
#
# import "math/rand"
#
# func main() {
# 	players := []string{"ada", "bob", "cy"}
roll := rand.IntN(6) ?? 0
rand.Shuffle(mut players)
# }
```

## The source

They draw from a source in the runtime that is keyed from the system's random bytes. Nobody can tell what they will give, from one run to the next or from the numbers before.

The source is ChaCha8, the ChaCha stream cipher at eight rounds, as Go's package functions use. So a program that draws a session identifier from `rand.Int()`, as programs do whatever a manual says, is not caught out.

Each thread has a generator of its own, so tasks draw with no lock, and one task's numbers never slow another's. There is nothing to seed and nothing to share.

The key comes from the system's random bytes, which every system Snello runs on gives. Were a system to give none, the program would still run, on a key made of the clock. Its numbers could then be worked out by anyone who knows when the program started, and would no longer fit an identifier that must not be guessed.

## Which to use

Use a `Rand` when a run must repeat, and the package functions everywhere else, except for a secret: for that, use [crypto/rand](/book/20-numbers/06-cryptorand-random-bytes-for-secrets/).
