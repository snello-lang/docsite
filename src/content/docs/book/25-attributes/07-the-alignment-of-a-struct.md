---
title: "25.7. The alignment of a struct"
description: "Align and CacheLine, the attributes the compiler reads itself, which give a struct an alignment of its own, and why a program wants one."
---
One attribute is read by the compiler itself: `Align`. Written on a struct, it gives the struct an alignment of its own. The compiler lays the struct out, and the runtime allocates it, by that alignment wherever a value of it is placed:

- a local or a package variable;
- a field;
- an element of an array or a slice;
- the box of an `Arc` or a `Mutex`;
- a channel's buffer;
- a spawned task's arguments.

```snello
# package main
#
# import "sync"
#
struct Shard @CacheLine { hits sync.Counter }   // one shard a cache line
struct Lane @Align(16) { x, y, z, w f32 }       // a vector's alignment
#
# func main() {}
```

## Why a program wants it

Say two words sit in one cache line, and a different core changes each. Each change then costs the transfer of the line between the cores. So an atomic add that takes a few nanoseconds alone takes a hundred when it shares a line with another core's word.

Padding a struct by hand with a field of bytes does not remove that. The struct's alignment stays its natural one, and a slice of such structs lands wherever the allocator puts it.

`@CacheLine` is the alignment of a cache line, 128, the same on every platform Snello builds for. `@Align(n)` takes any power of two from 1 to 128: a vector's alignment, or a line's.

## The rules

The rules are few:

- The struct's size is rounded to its alignment, so elements in a row each begin at it.
- A struct holding an aligned struct takes its alignment.
- An aligned struct is not a variant's field, and not a `Result`'s value or error, whose payload is words at a fixed offset. The message says to hold it in a struct, an option or a tuple instead.

Alignment is all it does. There is no packing, no reordering of fields, and nothing reached at run time. A program that writes no `Align` is laid out exactly as before.
