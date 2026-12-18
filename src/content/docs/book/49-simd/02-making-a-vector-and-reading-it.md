---
title: "49.2. Making a vector and reading it"
description: "How a vector is made, loaded from a slice, stored into one and read lane by lane; a load and a store check bounds once and need no alignment."
---
| Way | What it gives |
|---|---|
| `Vector<T, N>.Splat(value)` | every lane `value` |
| `Vector<T, N>.FromArray(lanes)` | lane `i` the array's element `i` |
| `Vector<T, N>.Load(slice, at)` | the `N` elements of a slice from `at`, or `None` when fewer than `N` remain |
| `v.ToArray()` | the lanes as an array |
| `v.Store(mut slice, at)` | the lanes written into a slice from `at`, `false` and nothing written when they do not fit |
| `v[i]` | lane `i` |

A load and a store check the slice's bounds once, for all their lanes. They need no alignment: any index of any slice will do.

They never read or write past a slice's end. Where the lanes do not fit, `Load` gives `None` and `Store` gives `false`. So a loop stops with `?? break` and never needs a check of its own.

`v[i]` past the lanes stops the program, as an array's index past its end does.
