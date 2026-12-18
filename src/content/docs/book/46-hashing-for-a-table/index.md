---
title: "46. Hashing for a table of your own: hash/maphash"
description: "hash/maphash gives a program the keyed hash Snello's maps use, for a table it keeps itself."
---
A `map` hashes its keys for you. A program that keeps a table of its own needs the hash itself, to choose the slot a key goes in. Such a table might be:

- a cache with its own eviction;
- an interner that hands out small numbers for strings;
- a server that holds each key and its value in one block.

`hash/maphash` gives that program the hash the maps use. This chapter explains why the hash needs a key, shows how to draw one and hash with it, and says what a hash must not be used for.

The reasoning behind the package is in the `hash/maphash` section of the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md#hashmaphash).
