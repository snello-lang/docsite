---
title: "46. Hashing for a table of your own: hash/maphash"
description: "A map hashes its keys for you."
---
A `map` hashes its keys for you. A program that keeps a table of its own, a cache with its own eviction, an interner that hands out small numbers for strings, a server that holds each key and its value in one block, needs the hash itself, to choose the slot a key goes in. `hash/maphash` gives it the one the maps use.
