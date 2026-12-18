---
title: "9.9. What a value costs"
description: "What a slice, a map and a string cost in words and allocations, how a map is laid out and hashed, and what a view of one costs."
---
Here is what each collection costs in memory and in allocations.

## Slices

- A slice is three words: a pointer to its elements, a length and a capacity.
- Its elements lie one after another in one allocation.
- `Push` doubles the room when it runs out, so appending `n` elements allocates about `log n` times.

## Maps

- A map is eight words.
- Its keys and values lie in insertion order in one block, with each key's hash, and an index finds them. The index is a Swiss table, as Go's and Rust's maps are, which compares keys only where seven bits of the hash already match.
- A removed entry leaves its place until the next growth compacts the block.
- Keys are hashed with a seed drawn when the program starts, as in Go and Rust, so keys chosen to collide cannot be prepared ahead. The seed changes nothing a program sees, since a range follows insertion order.
- `make(map[K]V, n)` makes room for `n` entries at once.

## Strings

- A string is two words, a pointer and a length.
- A literal points at the program's own bytes.
- Only `+`, `Clone`, `ToUpper` and `ToLower` allocate.
- `string(b)` copies the bytes of a place, which keeps them. It moves those of a temporary, `string(take(mut b))` or `string(built())`, into the string with nothing copied.

## Views

A borrow of part of a slice or a string is the same two or three words, pointing into the middle. It allocates nothing.
