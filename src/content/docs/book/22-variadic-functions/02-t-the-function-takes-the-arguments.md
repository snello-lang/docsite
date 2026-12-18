---
title: "22.2. ...T: the function takes the arguments"
description: "How a ...T parameter takes its arguments: an owned slice made for the call, what moves into it, and when it allocates."
---
Inside the function, `xs ...T` is an owned `[]T`: a slice made for the call, with the arguments moved into it in order. The function ranges over it, indexes it, keeps it or passes it on. It drops the slice at its end like any slice it owns, and the elements with it.

An argument that is not `Copy` moves, as one passed to a parameter by value does. So the caller cannot use it after the call:

```snello compile_fail
# package main
#
func consume(parts ...string) {}

# func main() {
s := "a".Clone()
consume(s, "b".Clone())
print(s)                  // s is used after it was moved into consume
# }
```

Pass a clone, `consume(s.Clone())`, or take the arguments as `...ref T`.

The slice costs nothing when the function only reads it. The caller lays the arguments out on its own stack. A function that ranges over its slice, indexes it, changes its elements or lends it uses them there, so `Sum(1, 2, 3)` allocates nothing.

A function that keeps the slice gives it a buffer of its own when it starts. It keeps the slice by returning it, storing it, or passing it on with `...`. A function that pushes onto the slice moves it to a buffer then. Either costs the allocation a slice literal would.

Each argument is an element of the function's slice. A closure that borrows a local cannot be an element of a slice literal, so it cannot be an argument either, whether or not the function keeps the slice:

```snello compile_fail
# package main
#
func run(fs ...func()) {}

# func main() {
w := "w".Clone()
run(func() { print(w) })  // closure captures w by borrow and cannot be stored
# }
```

Give the closure what it needs by value, or take it as a `func()` parameter, which the compiler follows.
