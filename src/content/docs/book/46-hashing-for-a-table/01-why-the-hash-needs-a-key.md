---
title: "46.1. Why the hash needs a key"
description: "A hash table is fast while its keys spread over its slots."
---
A hash table is fast while its keys spread over its slots. If many keys fall in one slot, every lookup of them walks the same list, and a table of a million keys can answer like a list of a million. A hash that is the same in every program, as `hash/fnv`'s is, lets anyone who chooses a table's keys, a client sending names to a server, compute in advance keys that all fall together, and send them. This is called hash flooding, or HashDoS.

The defence is a key the program draws when it starts and keeps to itself: the hash of a name depends on the key, so nobody outside the program can tell which names collide. Snello's maps are keyed so, and `hash/maphash` hands the same keyed hash to a program.
