---
title: "47.5. What it costs"
description: "Nothing is allocated where the call is, and nothing of the format is read when the program runs:"
---
Nothing is allocated where the call is, and nothing of the format is read when the program runs:

- **The format is a constant.** The compiler reads it once, when the program is compiled, and keeps the format and the text between its verbs in a table in the program's read-only data.
- **Each argument is lent**, its address laid out in the caller's frame beside a function the compiler chose for its type and its verb, the same formatting `Printf` would write for it, width, precision and flags included.
- **A function that drops the `Args` formats nothing.** A logger whose level is off pays for the call and for laying out the addresses, and nothing more.

Formatting walks the table: each piece of text and each argument's text, the latter through its function, appended to one buffer that becomes the string. A call of `fmt.Printf`, `Sprintf` or `Fprintf` with its format written at the call does not walk anything: the compiler writes the formatting in place, as it always did, so `Printf` costs what it cost.
