---
title: "B.6. Chapter 7: Owned pointers"
description: "How Snello's owned pointer, *T with one owner, differs from Go's pointers, and which tool takes each job a Go pointer does."
---
This page maps [Owned pointers](/book/07-owned-pointers/) onto Go. In Go a pointer is an address the GC keeps alive. In Snello `*T` owns what it points at.

| In Go | In Snello |
|---|---|
| `&x` takes the address of a variable; the GC keeps it alive | `&expr` moves the value to the heap. The pointer is its one owner, and a borrow of what it holds lasts no longer than a borrow of anything else |
| `p := &Node{}`; copying `p` makes a second pointer to the same node | A pointer moves. There is one owner, so no two names reach one node |
| `*p` to read through, `p.field` as a shortcut | `p.field` the same; `*p` only to read or replace the whole value |
| `next *Node` is `nil` at the end of a list | `next *Node?` is `None` at the end. There is no `nil` |
| `p == q` compares addresses | `p == q` compares what they hold |
| A cycle of pointers is collected eventually | A cycle cannot be built from owned pointers; use an arena ([Arenas and indices](/book/13-arenas-and-indices/)) |
| A pointer for every job: a method that changes a struct, a large argument, a shared value, `nil`, a recursive type | A tool for each: a `mut` receiver; a `ref` or `mut` parameter; `rc.Rc` or `sync.Arc`; `T?`; and `*T` for a recursive type, or for a large struct that moves often ([When to use a pointer](/book/07-owned-pointers/01-when-to-use-a-pointer/)) |
| `return &local`, which the GC keeps alive | Return the value. `&` moves a value to the heap and takes no address, and a borrow of a local cannot leave its function |
