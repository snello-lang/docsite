---
title: "47.1. Why it is there"
description: "A logger is called with a message made of values: a count, a path, a duration."
---
A logger is called with a message made of values: a count, a path, a duration. Without `fmt.Args` it takes a finished string, `log.Info(fmt.Sprintf("served %d in %v", n, d))`, and that costs twice:

- **The string is made whether the line is written or not.** A logger whose level is off still pays for every `Sprintf` its callers made, an allocation and the formatting of every value, and a program that logs in a loop pays it at every pass.
- **The check is at `Sprintf`, not at the logger.** It holds, but the caller writes the formatting by hand at every call, and the logger can do nothing with the format itself, such as keying on it.

With a `fmt.Args` parameter, the call is `log.Info("served %d in %v", n, d)`. The format is checked against `n` and `d` at that line, nothing is formatted until the logger asks for it, and a level that is off formats nothing.
