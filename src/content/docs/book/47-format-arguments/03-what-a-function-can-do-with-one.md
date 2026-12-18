---
title: "47.3. What a function can do with one"
description: "A fmt.Args can be formatted, passed on or asked for its format; it cannot be taken apart or built by hand."
---
A function can do three things with a `fmt.Args`, and none of them takes it apart:

- **Format it.** `fmt.Printf(a)` prints it, `fmt.Sprintf(a)` returns it as a new string, and `fmt.Fprintf(mut w, a)` writes it to any `io.Writer`. In a test, so do `testing.Logf(a)` and `expect.Failf(a)`. An `Args` is a `fmt.Stringer`, so `fmt.Println(a)` and a verb, `fmt.Printf("[%v]", a)`, print its text too.
- **Pass it on**, to another function that takes one.
- **Read its format**, `a.Format()`: the format as it was written, for a logger that counts or groups its lines by it.

A function cannot read one argument out, count the arguments or ask their types. That would be reflection when the program runs, which Snello does not have.

A program cannot build an `Args` either: `fmt.Args{}` is refused, and `var a fmt.Args` has no zero value. The one way to make one is a call.
