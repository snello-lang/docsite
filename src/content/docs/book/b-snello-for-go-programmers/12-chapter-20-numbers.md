---
title: "B.12. Chapter 20: Numbers"
description: "Unchanged: the names and the arguments of math's functions and their special cases, math/bits' names with the width at the end, and the numbers a seeded…"
---
Unchanged: the names and the arguments of `math`'s functions and their special cases, `math/bits`' names with the width at the end, and the numbers a seeded generator gives, which are those of Go's `rand.New(rand.NewPCG(seed1, seed2))`.

| In Go | In Snello |
|---|---|
| `math.MaxInt8` is an untyped constant | `math.MaxInt8` is an `i8`; each limit has the type it is the limit of |
| `math` is written in Go, with assembly on some processors | the powers, logarithms and trigonometry are the system's math library's, within a few units in the last place |
| `bits.Div64` panics on a zero divisor or a quotient past 64 bits | `bits.Div64` returns an option, `None` for either |
| `rand.New(rand.NewPCG(1, 2))`, a `*Rand` over a `Source` | `rand.New(1, 2)`, a `Rand`; one generator, no `Source` to choose |
| `r.IntN(0)` panics | `r.IntN(0)` is `None`; `IntN` returns `int?` |
| `r.Perm(-1)` panics | `r.Perm(-1)` is an empty slice |
| `r.Shuffle(len(xs), func(i, j int) { xs[i], xs[j] = xs[j], xs[i] })` | `r.Shuffle(mut xs)` |
| A `*Rand` is shared by copying the pointer | A `Rand` is a value: lend it by `mut` to share one sequence; a copy replays from the same point, as a copied `PCG` does |
| `rand.N`, generic over any integer type or a `Duration` | not in the package: `IntN` for an `int` |
| `NormFloat64` and `ExpFloat64` give the same numbers on every processor but where Go's own `Log` differs, assembly on amd64 | the same numbers as Go's for a seed but in the far tail, about one draw in two thousand, computed with the system's logarithm, which may differ in its last bit |
| `crypto/rand.Read(b)` returns `n, err`, always `len(b), nil` since Go 1.24, and crashes the program if the system fails | `rand.Read(mut b)?` returns a `Result`, an `Err` with the system's reason if it fails, never a panic; `rand.Uint64()?` and `rand.IntN(n)?` draw numbers at once |
| `subtle.ConstantTimeCompare(a, b)` returns an `int`, 1 or 0 | `subtle.EqualBytes(ref a, ref b)` returns a `Choice`, which an `if` does not take until `Declassify()` gives the `bool`; `ConstantTimeSelect` and `ConstantTimeCopy` are `Select` and `Assign`, over any integer type |
