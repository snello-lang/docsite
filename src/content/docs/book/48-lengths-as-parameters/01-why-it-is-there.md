---
title: "48.1. Why it is there"
description: "Why a length parameter: a structure or a function over arrays is written once and keeps its items in place, sized where it is used."
---
Some structures hold their items inside themselves, in their owner's frame or struct, with nothing allocated and nothing to free:

- a ring of 64 messages in a task;
- a stack of 16 frames in a parser;
- a window of 8 samples in a filter.

Without a length parameter, such a structure is written once for each size, or takes a slice, which is a pointer to a block somewhere else. With one, it is written once, and the size is chosen where it is used.

A function over arrays is the same. `Sum<N: int>(xs ref [N]f64)` takes an array of any length, and the array stays where its owner keeps it. The call looks like any call, since the length is found from the argument.
