---
title: "16.20. What a test cannot do, and why"
description: "The limits of a test: memory a failed test leaves, panics in C, assertions on spawned tasks, no caching or coverage, and no race detector."
---
A test has these limits:

- **Memory of a failed test.** The values with `Drop` methods are dropped when a test fails. The plain memory of the frames the panic abandoned, such as a slice of numbers or a message a `Sprintf` built, is not freed until the process ends, since a guard per owned value would cost every program for the sake of a failed test. So a test build is a release build, and the debug build's report of leaks is for programs.
- **A panic inside C** a package binds is not caught, since C does not unwind.
- **An assertion on a task the test spawned** is a plain panic: it prints `panic:` with the message and ends the process. The mark that turns a failure into a report belongs to the test's own task. Send what a spawned task finds back over a channel, and assert on the test's task.
- **No caching of results, and no coverage.** `snello test` does neither.
- **An assertion takes an option or a result by value.** `expect.IsSome(h.Peek())` on a `ref T?` is refused, since the value cannot move out of the borrow. Bind it instead: `if v := h.Peek() { expect.Equal(v, ref 2) }`.
- **No race detector**, because a data race is a compile error in Snello. A value reaches another task by a move, inside an `Arc`, or through a channel, and a `mut` of a shared value comes only through a lock that owns it, as [The rule](/book/10-concurrency/01-the-rule/) explains. A package variable is under the same rule: every task reads it, and it changes only through what it holds.
