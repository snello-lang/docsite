---
title: "9. Collections: slices, maps and strings"
description: "Slices, maps and strings, the deques, sets and ordered maps of the standard library, arrays, and how to build a container of your own."
---
A slice is an owned, growable list. A map is an owned table from keys to values. A string is an owned sequence of bytes holding UTF-8 text.

All three own their memory, so the rules of [Ownership](/book/05-ownership/) apply to them:

- they move when assigned or passed by value;
- they are lent with `ref` and `mut`;
- they are freed when their owner is dropped.

None of them is ever `nil`. A slice or map declared without a value is empty and ready to use.

This chapter shows how to make, change and walk each of them, and their methods. It covers the deques, sets and ordered maps of the standard library, fixed-length arrays, how to build a container of your own, and what each value costs.
