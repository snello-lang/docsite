---
title: "20.4. math/rand: a generator with a seed"
description: "rand.New(seed1, seed2) makes a Rand, a generator that gives the same numbers for the same seed on every system, for runs that must repeat."
---
`rand.New(seed1, seed2)` returns a `Rand`, a generator that gives the same numbers for the same two seed words, on every system and in every build. It is for a simulation, a test or a game, where a run must be repeatable.

```snello title="seeded.snello"
# package main
#
# import "math/rand"
#
# func main() {
# 	deck := []int{1, 2, 3, 4, 5, 6}
r := rand.New(2026, 79)
roll := r.IntN(6) ?? 0          // 0 to 5
chance := r.Float64()           // 0 up to, not including, 1
r.Shuffle(mut deck)             // the deck in a random order
order := r.Perm(6)              // 0 to 5 in a random order
# }
```

| Method | What it returns |
|---|---|
| `Int()`, `Int64()` | a random `int` or `i64` that is not negative |
| `IntN(n)` | an `int?`: a number from 0 up to, not including, `n`, each as likely as another, or `None` when `n` is zero or negative |
| `Uint64()`, `Uint32()` | a random `u64` or `u32`, every value as likely as another |
| `Float64()`, `Float32()` | an `f64` or `f32` from 0 up to, not including, 1 |
| `NormFloat64()` | a number from the normal distribution with mean 0 and standard deviation 1: `mean + stddev*r.NormFloat64()` for another |
| `ExpFloat64()` | a number from the exponential distribution with rate 1, greater than 0: `r.ExpFloat64() / rate` for another rate |
| `Shuffle(xs)` | nothing: the elements of `xs` are put in a random order, every order as likely as another |
| `Perm(n)` | the numbers 0 to `n-1` in a random order, in a slice it allocates; no numbers when `n` is zero or negative |

## No number to return

`IntN` returns an option, because a bound of zero leaves no number to return, and the library panics on no mistake a caller can make.

- A program that knows its bound is positive writes `r.IntN(6) ?? 0`.
- A program that draws an index, `xs[r.IntN(len(xs))?]`, hands the empty slice to its caller as `None` instead of indexing nothing.

`Perm` allocates its `n` numbers. A count more than memory holds ends the program, as any allocation that fails does.

`Shuffle` takes the slice itself, by `mut`, and exchanges its elements in place. So it shuffles a slice of any element, a string or a struct with a `Drop` as well as an `int`: nothing is copied.

## A copy replays the sequence

A `Rand` is a plain struct of two words, the whole of its state. It is copied as any struct of plain values is, as [Copy types](/book/05-ownership/03-copy-types/) shows. A copy goes on from where the original was, and gives the same numbers:

```snello title="replay.snello"
# package main
#
# import (
# 	"fmt"
# 	"math/rand"
# )
#
# func main() {
r := rand.New(1, 2)
saved := r                             // the place to replay from
fmt.Println(r.Int() == saved.Int())    // true: the same number from both
# }
```

```text
true
```

That is how a program replays a sequence, or tries two branches of a simulation from one point.

To draw one sequence from several functions, lend the generator: a function that draws takes `r mut rand.Rand`, and the caller passes `mut r`. A `Rand` crosses into a task as any plain value does, and the task draws from its own copy.

## The generator

The generator is PCG, the permuted congruential generator in its DXSM form, with 128 bits of state. Its numbers are the ones Go's `math/rand/v2` gives for `rand.New(rand.NewPCG(seed1, seed2))`, so a sequence a Go program recorded is the sequence a Snello program gets.

There is one exception. A normal or exponential number from the far tail of its distribution, about one draw in two thousand, is computed with the system's logarithm. It may differ from Go's, or from another system's, in its last bit, as Go's own does between processors.

What the generator gives can be worked out from what it gave. It is no source of secrets.
