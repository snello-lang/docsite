---
title: "7.2. Reading through a pointer"
description: "How to reach the value a pointer holds, lend it, replace it, and what moving, comparing and printing a pointer do."
---
A pointer reaches what it holds with a dot, like a borrow does: `n.value`, `n.left`, `p.Describe()`.

Passing a pointer where a `ref T` is wanted lends what it holds: `total(head)`, with `head` a `*Node`, fits `total(n ref Node)`.

You write `*p` only to read or replace the whole value. `*boxed` is the `Point` inside `boxed`, and `*cur = Some(&Node{...})` writes through a `mut` borrow of a pointer slot.

A pointer is an owned value like any other:

- Assigning or passing it by value moves it. A pointer is never copied, since that would make two owners.
- `==` on two pointers compares what they hold.
- Printing one prints what it holds, so a pointer is invisible in output: `{1 Some({2 None})}` is a list of two nodes.
