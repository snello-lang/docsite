---
title: "6.2. The three modes"
description: "A parameter takes its value, borrows it to read with ref, or borrows it to change with mut, and the compiler holds the callee to it."
---
A parameter says exactly one of three things about its argument, and the compiler holds the callee to it:

| Parameter | Meaning | After the call, the caller… |
|---|---|---|
| `func f(v T)` | **Take.** Ownership moves into `f`. | cannot use `v` (moved), unless `T` is `Copy` |
| `func f(v ref T)` | **Look.** A shared, read-only borrow. | still owns `v`, unchanged |
| `func f(v mut T)` | **Change.** An exclusive, mutable borrow. | still owns `v`, possibly changed |

A function declared `ref` cannot change its argument. A function declared by value cannot be called twice with the same argument.

To choose:

- **Reading it:** `ref`.
- **Changing it:** `mut`.
- **Keeping it, sending it or consuming it:** by value.

`Copy` types are passed by value everywhere, and for them the first mode is a plain copy.
