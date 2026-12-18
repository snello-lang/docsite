---
title: "31.7. What it costs"
description: "An adapter is a struct of the iterator it wraps and its function, and each instance is compiled for its own types, so a chain is a loop with the calls…"
---
An adapter is a struct of the iterator it wraps and its function, and each instance is compiled for its own types, so a chain is a loop with the calls written into it. On an Apple M1 Mac (macOS 27.2, Apple clang 21, Go 1.27.4), the sum of the squares of the even numbers among a million, twenty times over ([`bench/iterators.snello`](https://github.com/snello-lang/snello/blob/main/bench/iterators.snello), and [`bench/iterators.go`](https://github.com/snello-lang/snello/blob/main/bench/iterators.go) for Go, its adapters over Go's range-over-function iterators), costs per item, in nanoseconds, the median of eleven runs:

| | Snello | Go |
|---|---|---|
| `iter.Over(ref xs).Filter(isEven).Map(square).Fold(0, add)` over a slice | 0.55 | 0.64 |
| the loop written by hand over the same slice | 0.29 | 1.26 |
| the same chain from the back, `iter.Over(ref xs).Rev()` | 0.48 | 0.63 |
| `d.Iter().Filter(isEven).Map(square).Fold(0, add)` over a deque | 0.48 | 0.95 |
| the loop written by hand over the same deque | 0.39 | 1.26 |
| a chain over an iterator that counts | 0.58 | 0.63 |

The loop by hand is vectorized and the chain, a loop that leaves from inside, is not, so the chain costs up to twice as much; every chain costs less than Go's, and Go's loop by hand over the slice costs four times Snello's. [Snello language design](https://github.com/snello-lang/snello/blob/main/_docs/design/01-language-design.md) has the numbers beside other programs'. Both programs hold one collection at a time, the deque's room reserved once, and the Go program walks a ring written as the deque is, since Go has none; the Snello program's peak is 9 MB against Go's 20, since the slice is built in the room the dropped deque leaves, where Go's collector has not freed the slice when the ring is allocated.
