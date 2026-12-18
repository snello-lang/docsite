---
title: "6.13. What cannot be written"
description: "The borrow patterns Snello cannot express, and the idiom to write instead of each."
---
Some patterns cannot be written with borrows. Each has an idiom that does the same job:

| Not expressible | Idiom instead |
|---|---|
| An owned value holding a borrow: `*Lexer`, `chan ref T`, a stored callback that captures a local | A slice or a map of borrows, an iterator (a borrow-holding struct), indexes, or own the data |
| A closure that returns a borrow of what it captured, `func() ref string { return ref w }` | Pass it as an argument, or write the code in place |
| A closure that stores a borrow in a variable outside it | A loop, or return the borrow and store it outside |
| A trait value of a type that holds a borrow, `show(View{s: ref s})` | A bound, `func show<N: Namer>(n ref N)` |
| A deferred call on an element, `defer show(ref xs[0])`, or on a field through a pointer | `defer func() { show(ref xs[0]) }()` |
| Two elements of one slice at once, `add(mut xs[0], ref xs[1])` | Copy one out first |
| A method called while a field of its receiver is lent | Change the field in place, or a function of the fields it needs |
| A self-referential struct | An arena with indexes ([Arenas and indices](/book/13-arenas-and-indices/)) |
| Lending a local to a spawned task | Move it in, or share it through `sync.Arc` ([Sharing state: sync](/book/10-concurrency/06-sharing-state-sync/)) |
