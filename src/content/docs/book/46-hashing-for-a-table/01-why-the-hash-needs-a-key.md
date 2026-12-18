---
title: "46.1. Why the hash needs a key"
description: "Why a hash table needs a keyed hash: an unkeyed one lets anyone who chooses the keys make them all fall in one slot."
---
A hash table is fast while its keys spread over its slots. If many keys fall in one slot, every lookup of them walks the same list. A table of a million keys can then answer like a list of a million.

A hash that is the same in every program, as `hash/fnv`'s is, can be attacked. Anyone who chooses a table's keys, such as a client sending names to a server, can compute in advance keys that all fall together, and send them. This is called hash flooding, or HashDoS.

The defence is a key the program draws when it starts and keeps to itself. The hash of a name depends on the key, so nobody outside the program can tell which names collide. Snello's maps are keyed this way, and `hash/maphash` gives a program the same keyed hash.
