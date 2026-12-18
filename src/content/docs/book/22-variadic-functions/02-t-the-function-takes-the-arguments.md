---
title: "22.2. ...T: the function takes the arguments"
description: "Inside the function, xs ...T is an owned []T: a slice made for the call, the arguments moved into it in order."
---
Inside the function, `xs ...T` is an owned `[]T`: a slice made for the call, the arguments moved into it in order. The function ranges over it, indexes it, keeps it or passes it on, and drops it at its end like any slice it owns, dropping the elements with it.

An argument that is not `Copy` moves, as one passed to a parameter by value does, so the caller cannot use it after the call:

```snello ignore
func consume(parts ...string) {}

s := "a".Clone()
consume(s, "b".Clone())
print(s)                  // s is used after it was moved
```

Pass a clone, `consume(s.Clone())`, or take the arguments as `...ref T`.

The slice costs nothing when the function only reads it: the caller lays the arguments out on its own stack, and a function that ranges over its slice, indexes it, changes its elements or lends it uses them there, so `Sum(1, 2, 3)` allocates nothing. A function that keeps the slice, by returning it, storing it or passing it on with `...`, gives it a buffer of its own when it starts, and one that pushes onto it moves it to one then; either costs the allocation a slice literal would.

Each argument is an element of the function's slice, so a closure that borrows a local is none, as it is no element of a slice literal, whether or not the function keeps the slice:

```snello ignore
func run(fs ...func()) {}

w := "w".Clone()
run(func() { print(w) })  // closure captures w by borrow and cannot be stored
```

Give the closure what it needs by value, or take it as a `func()` parameter, which the compiler follows.
