---
title: "5.8. Checking the drops: snello build -debug"
description: "What snello build -debug checks as a program runs: values never released, values used after their release, and what each report looks like."
---
The compiler decides where every value is freed. So a mistake in the compiler would be a leak, or a value used after its release, and neither makes a program fail on its own. A debug build makes both fail:

```sh
snello build -debug prog.snello
./prog
```

The binary runs the same program with a checking runtime.

## Values never released

Every allocation is counted. A program that returns from `main` with values still unreleased reports them, and exits with code 3:

```text
snello: 3 blocks (9 bytes) not released
  3 bytes: t h e
  3 bytes: a n d
  3 bytes: t h e
```

## Values used after their release

Released memory is filled with a poison byte, and kept from reuse for a while. A released place is poisoned too.

- A string, slice, map, pointer or file read after its release is seen by the runtime operation that reads it. That operation panics with `a released string was used`, naming the kind of value.
- An owned pointer read after its value moved away panics with `a moved pointer was used`.
- A task that ends is kept unfreed for a while too. A wake the runtime gives it late stops the program with `fatal error: a wake reached a task that has ended`, a mistake of the runtime's and never of a program.

A release build does none of this, and runs at full speed.

## What it catches

No program the checker accepts should ever fail this way. So a drop the compiler forgets, or places wrongly, shows as a failure, rather than as a slow leak.

The debug build also catches the one escape the checker does not see yet: a closure capturing a local that a function stores through a parameter of function type, when the closure is called after the local is gone.
