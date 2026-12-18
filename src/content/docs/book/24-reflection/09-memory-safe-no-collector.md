---
title: "24.9. Memory safe, no collector"
description: "Why reflection is memory safe without a collector: it adds nothing at run time, and what runs is ordinary code over ordinary values."
---
Reflection adds no kind of value, and nothing to the program when it runs.

A reflecting function is a generic function. It is checked once against the rules every function is held to, then compiled per type with its loops written out. So what runs is ordinary code over ordinary values, each owned once and dropped once:

- A field is lent and never moved, so no `Drop` reads a field taken from it.
- A value is built by a literal naming every field, so none is half made, and a `?` drops the fields made before it.
- A type is built from its fields only where a literal of it could be written, or where its package listed `Reflect`, so nothing is forged.
- Field and variant names are constant strings in the code written per type, and nothing describes a type at run time.
- An Encoder and a Decoder hold a `mut` borrow of their writer or reader, so nothing else uses it while they live.
- A Decoder reads each value where it lies in its block, through a borrow of the block that ends before the next read moves it.
