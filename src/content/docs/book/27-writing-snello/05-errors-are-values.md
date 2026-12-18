---
title: "27.5. Errors are values"
description: "A library never panics on its caller's input: a missing value is an option, a failure a Result whose error says what was found and where."
---
A library never panics on what its caller gives it:

- A value that may be missing is an option, `Node?`.
- An operation that may fail returns a `Result` whose error says what was found and where, `json: expected a value at offset 12`.
- `?` passes an error up, and `??` gives the value to use instead ([?: pass the failure up](/book/08-option-result/06--pass-the-failure-up/) and [??: a value or an exit](/book/08-option-result/05--a-value-or-an-exit/)).

A panic is for a mistake in the program itself, never for a caller's input, and the standard library does not panic on one. `expect` and `testing` are the exception by design, since failing the test that called them is what they are for.
