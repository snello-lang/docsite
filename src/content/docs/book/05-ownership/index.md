---
title: "5. Ownership: moves, Copy, take and Drop"
description: "How Snello frees memory without a garbage collector: one owner per value, moves, Copy types, take, Drop, and checking the drops with a debug build."
---
Snello has no garbage collector. Memory is freed at a point the compiler knows, and the rule that makes that possible is ownership: **every value has exactly one owner, and the value is freed when its owner goes out of scope.**

The owner is a variable, a field, an element, or a temporary. The compiler knows which, so every free is decided at compile time and costs nothing at run time.

This chapter is what that rule asks of you. It shows how a value moves from owner to owner, which values copy instead, how to move a value out of a container with `take`, and how `Drop` runs code when a value goes. You also see how `snello build -debug` checks the drops as the program runs, and what the compiler reports when a rule is broken.

Every message in this chapter is the one the compiler prints, shortened where it goes on to name what took the value: `s is used after it was moved into eat`.
