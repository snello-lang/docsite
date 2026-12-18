---
title: "47.3. What a function can do with one"
description: "fmt.Args is a value with three things in it, none of which a function can take apart:"
---
`fmt.Args` is a value with three things in it, none of which a function can take apart:

- **Format it.** `fmt.Printf(a)` prints it, `fmt.Sprintf(a)` returns it as a new string, and `fmt.Fprintf(mut w, a)` writes it to any `io.Writer`. So do `testing.Logf(a)` and `expect.Failf(a)` in a test. An `Args` is a `fmt.Stringer`, so `fmt.Println(a)` and a verb, `fmt.Printf("[%v]", a)`, print its text too.
- **Pass it on**, to another function that takes one.
- **Read its format**, `a.Format()`, the format as it was written, for a logger that counts or groups its lines by it.

It cannot read one argument out, count them or ask their types: that would be reflection when the program runs, which Snello does not have. A program cannot build one either: `fmt.Args{}` is refused, and `var a fmt.Args` has no zero value. The one way to make one is a call.
