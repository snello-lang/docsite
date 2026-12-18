---
title: "16.19. Catching a panic"
description: "testing.Catch(f) runs a function and gives the message of its panic, if any; only a test can use it."
---
`testing.Catch(f) string?` runs `f`. It returns `None` when `f` returns, or `Some(message)` when it panics. On the way, the values `f` made are dropped; what the caller holds is untouched.

The runner catches a failing test with it, and `expect.Panics` is built on it.

A program outside a test file has no use for it and cannot import it. A panic is a bug, not an error, as [Option, Result, ? and ??](/book/08-option-result/) says, and a program does not catch its bugs.
