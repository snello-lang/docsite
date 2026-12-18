---
title: "7.5. What a value costs"
description: "What a pointer costs in memory and time: its size, its one allocation, and what moving and reaching through it do."
---
Here is what a pointer costs:

- A pointer is one machine word, and `*Node?` is a word and a flag.
- `&expr` is one allocation of the value's size. Nothing else in this chapter allocates.
- Moving a pointer copies the word, and reaching through it is one load.
- The cell is freed when its owner is dropped, the rule of [Dropping](/book/05-ownership/07-dropping/).
