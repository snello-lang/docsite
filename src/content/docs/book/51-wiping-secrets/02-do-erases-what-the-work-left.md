---
title: "51.2. Do erases what the work left"
description: "secret.Do runs a function, then erases what it left on the stack and in the registers."
---
Signing with a key spreads pieces of it over the stack and the processor's registers, in variables the program has no name for. `secret.Do` runs a function, then erases all of it, and returns what the function returned.

It costs about a microsecond (1.0 µs on a task, on an Apple M1 running Linux on arm64). So it goes around a whole operation, a signature or the messages of a connection, and not around each small one.

- A task the function spawns has its stack erased as it ends.
- So has a task that fails inside `Do`.

Where the processor's timing matters too, write `subtle.WithDataIndependentTiming` inside it.
