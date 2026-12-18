---
title: "6. Borrows: ref and mut"
description: "How to lend a value to a function with ref and mut, the rules the compiler checks for every borrow, and what to write when it refuses one."
---
Moving is the right thing when the callee keeps the value. Most functions do not keep it: they look at it, or change it, and give it back. For those, a value is **borrowed**. It is lent to the callee for the length of the call, and its owner does not change. A borrow is written `ref T` to read or `mut T` to change.

This chapter shows how to lend a value and how long a borrow lives. It gives the rules the compiler checks, how to return a borrow or keep it with `keep`, and how structs, closures, slices and maps hold borrows. It ends with what cannot be written and the messages the compiler prints.

The reasoning behind borrows is in the design note [Borrows: ref and mut](https://github.com/snello-lang/snello/blob/main/_docs/design/04-borrows-ref-and-mut.md).
