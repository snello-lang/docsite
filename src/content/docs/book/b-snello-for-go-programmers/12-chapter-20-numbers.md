---
title: "B.12. Chapter 20: Numbers"
description: "How Snello's math, math/bits, math/rand, crypto/rand and crypto/subtle compare with Go's: typed limits, options in place of panics, one generator."
---
This page maps [Numbers](/book/20-numbers/) onto Go. These carry over unchanged:

- the names and the arguments of `math`'s functions, and their special cases;
- `math/bits`' names, with the width at the end;
- the numbers a seeded generator gives, which are those of Go's `rand.New(rand.NewPCG(seed1, seed2))`.

| In Go | In Snello |
|---|---|
| `math.MaxInt8` is an untyped constant | `math.MaxInt8` is an `i8`: each limit has the type it is the limit of ([math: the constants and the limits](/book/20-numbers/02-math-the-constants-and-the-limits/)) |
| `math` is written in Go, with assembly on some processors | `math` is written in Snello, from the published algorithms, but for `Sqrt`, `Floor`, `Ceil` and `Trunc`, each one instruction of the processor. So a function gives the same result, to the last bit, on every system. The powers, logarithms and trigonometry are within one unit in the last place ([math: the functions](/book/20-numbers/01-math-the-functions/)) |
| `bits.Div64` panics on a zero divisor or a quotient past 64 bits | `bits.Div64` returns an option, `None` for either |
| `rand.New(rand.NewPCG(1, 2))`, a `*Rand` over a `Source` | `rand.New(1, 2)`, a `Rand`. There is one generator, and no `Source` to choose ([math/rand: a generator with a seed](/book/20-numbers/04-mathrand-a-generator-with-a-seed/)) |
| `r.IntN(0)` panics | `r.IntN(0)` is `None`: `IntN` returns an `int?` |
| `r.Perm(-1)` panics | `r.Perm(-1)` is an empty slice |
| `r.Shuffle(len(xs), func(i, j int) { xs[i], xs[j] = xs[j], xs[i] })` | `r.Shuffle(mut xs)` |
| A `*Rand` is shared by copying the pointer | A `Rand` is a value: lend it by `mut` to share one sequence. A copy replays from the same point, as a copied `PCG` does |
| `rand.N`, generic over any integer type or a `Duration` | Not in the package: `IntN` for an `int` |
| `NormFloat64` and `ExpFloat64` give the same numbers on every processor, but where Go's own `Log` differs, in assembly on amd64 | The same numbers as Go's for a seed, but in the far tail, about one draw in two thousand, which is computed with a logarithm whose last bit may differ from Go's |
| `crypto/rand.Read(b)` returns `n, err`, always `len(b), nil` since Go 1.24, and crashes the program if the system fails | `rand.Read(mut b)?` returns a `Result`: an `Err` with the system's reason if it fails, never a panic. `rand.Uint64()?` and `rand.IntN(n)?` draw numbers at once ([crypto/rand: random bytes for secrets](/book/20-numbers/06-cryptorand-random-bytes-for-secrets/)) |
| `subtle.ConstantTimeCompare(a, b)` returns an `int`, 1 or 0 | `subtle.EqualBytes(ref a, ref b)` returns a `Choice`, which an `if` does not take until `Declassify()` gives the `bool`. `ConstantTimeSelect` and `ConstantTimeCopy` are `Select` and `Assign`, over any integer type ([Secrets in constant time](/book/50-secrets-in-constant-time/)) |
