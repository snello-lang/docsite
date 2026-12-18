---
title: "47.5. What it costs"
description: "A call that takes a fmt.Args allocates nothing and reads nothing of its format when it runs; a logger that drops the Args formats nothing."
---
A call that builds an `Args` allocates nothing, and nothing of the format is read when the program runs:

- **The format is a constant.** The compiler reads it once, when the program is compiled. It keeps the format and the text between its verbs in a table in the program's read-only data.
- **Each argument is lent.** Its address is laid out in the caller's frame, beside a function the compiler chose for its type and its verb. That function writes what `Printf` would write for it, width, precision and flags included.
- **A function that drops the `Args` formats nothing.** A logger whose level is off pays for the call and for laying out the addresses, and nothing more.

Formatting walks the table. Each piece of text, and each argument's text through its function, is appended to one buffer that becomes the string.

A call of `fmt.Printf`, `Sprintf` or `Fprintf` with its format written at the call walks nothing: the compiler writes the formatting in place. So `Printf` costs no more for taking a `fmt.Args`.
