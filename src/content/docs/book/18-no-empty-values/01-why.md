---
title: "18.1. Why"
description: "Why Snello has no implicit zero values for pointers, handles and the like: the null they would be, and what the rule buys."
---
Go gives every type a zero value, so `var x T` is always legal and always means something. For a number, a string or a slice, the zero is a real value: `0`, `""`, an empty slice. For a pointer, a map, a channel, a function or an interface, it is `nil`: a value that holds nothing and looks like one that does:

```go
var p *Node
fmt.Println(p.value)    // panic: runtime error: invalid memory address or nil pointer dereference
```

## The cost of nil

Nothing stops the program from building such a value, passing it on and storing it. It fails where it is used, which may be far from where it was made: in production, on a path no test took. The nil dereference is among the panics Go programs hit most often. Tony Hoare, who put the null reference into ALGOL W in 1965, called it his billion-dollar mistake.

The same idea comes back in other forms:

- In C#, a `struct` can always be zeroed with `default(T)`, whatever its constructor promises. That is how a `default` `ImmutableArray` throws on its first use.
- A Go `sync.Mutex` declared with `var` works, but only because Go designed its zero to be an unlocked lock. Any type that holds a resource behind a handle has a zero that holds none.

Snello's borrow rules make every borrow point at a live value, but on their own they say nothing about a value that is empty from the start.

## What Snello does

Rust and Swift close the hole the same way: there are no implicit zeros. A variable is given a value before it is read. A value that may be missing has a type that says so, `Option<T>` or `T?`, which the compiler makes every use handle.

Snello does the same, and keeps Go's zeros where they are real values. So the habit of `var n int` and `var b strings.Builder` still works.

## What it buys

- **A whole class of crash cannot be written.** A `*Node` always points at a node, a `sync.Mutex<int>` always has its lock, and an `rc.Rc<T>` always has its value. There is no check to forget, because there is nothing to check.
- **The type says when a value may be missing.** "Maybe a node" is `*Node?`, and the compiler makes the code that reads it handle `None`.
- **The compiler finds the mistake**, at `snello check`, with the line and what to write, and not a user at run time.
- **It costs nothing.** The checker only refuses programs; nothing runs at run time. A `*T` is still one machine word, now never null.
