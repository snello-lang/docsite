---
title: "31.7. What it costs"
description: "What an iterator chain costs: each adapter is compiled for its own types, and the measured cost per item beside Go's."
---
An adapter is a struct of the iterator it wraps and its function. Each instance is compiled for its own types, so a chain is a loop with the calls written into it.

The program measured sums the squares of the even numbers among a million, twenty times over: [`iterators.snello`](https://github.com/snello-lang/snello/blob/main/bench/iterators.snello), and [`iterators.go`](https://github.com/snello-lang/snello/blob/main/bench/iterators.go) for Go, with its adapters over Go's range-over-function iterators. The table gives the cost per item in nanoseconds, the median of eleven runs, on an Apple M1 Mac with macOS 27.2, Apple clang 21 and Go 1.27.4:

| | Snello | Go |
|---|---|---|
| `iter.Over(ref xs).Filter(isEven).Map(square).Fold(0, add)` over a slice | 0.55 | 0.64 |
| the loop written by hand over the same slice | 0.29 | 1.26 |
| the same chain from the back, `iter.Over(ref xs).Rev()` | 0.48 | 0.63 |
| `d.Iter().Filter(isEven).Map(square).Fold(0, add)` over a deque | 0.48 | 0.95 |
| the loop written by hand over the same deque | 0.39 | 1.26 |
| a chain over an iterator that counts | 0.58 | 0.63 |

- The loop by hand is vectorized. The chain, a loop that leaves from inside, is not, so the chain costs up to twice as much.
- Every chain costs less than Go's.
- Go's loop by hand over the slice costs four times Snello's.

Both programs hold one collection at a time, with the deque's room reserved once. The Go program walks a ring written as the deque is, since Go has none. The Snello program's peak memory is 9 MB, against Go's 20 MB: the Snello program builds the slice in the room the dropped deque leaves, while Go's collector has not yet freed the slice when the ring is allocated.
