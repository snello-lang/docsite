---
title: "3.9. Built-in functions"
description: "The functions every program has without an import: len, cap, make, panic, min, max, print, take, and the reflection built-ins."
---
A few functions are built into the language:

| Function | What it does |
|---|---|
| `len` | the length of a slice, map or string |
| `cap` | the capacity of a slice |
| `make` | builds a slice, map or channel of a given size |
| `panic` | stops the program with a message |
| `min`, `max` | the least and the greatest of two or more numbers of one type |
| `print` | a debugging aid; `fmt.Println` is the one to use for output |
| `take(mut place)` | moves a value out of a field or element, and leaves the zero value behind |
| `fields`, `variants`, `attr`, `refuse` | reflection; `refuse` refuses a program where it is compiled, with a message |

`take` belongs to [Ownership](/book/05-ownership/05-moving-out-of-a-container/). The reflection built-ins belong to [Reflection](/book/24-reflection/).

## What is not a built-in

- Slices and maps have methods rather than functions: `xs.Push(v)`, `m.Remove(k)`. [Collections](/book/09-collections/) has them.
- `&expr` allocates a value on the heap, as [Owned pointers](/book/07-owned-pointers/) shows.
- There is no `nil`: a value that may be absent has type `T?`, as [Option and Result](/book/08-option-result/) shows.
