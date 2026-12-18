---
title: "21.1. Why it is there"
description: "Why Snello has constants: one name for a fixed value, checked while the program is compiled and free when it runs."
---
A value that never changes belongs in one place, under a name, worked out once. Without constants, it is a number copied by hand wherever it is needed. Or it is a package variable, which costs a load at every use and could hold any value as far as the compiler knows.

A constant gives the value a name. The compiler computes it while the program is compiled, and checks it there:

- **A value out of its type's range is a compile error.** `const Limit u8 = 300` is refused: `300 does not fit in a u8, which holds 0 to 255`. In C, `#define LIMIT 300` assigned to a `uint8_t` compiles with a warning and holds 44. Go refuses it too. Snello holds every constant to the same rule, a struct's field and an array's length included.
- **Mistakes are caught before the program runs.** Division by zero, a lost fraction and a constant defined through itself are each named in a message. You do not meet them as a crash or a wrong number in production.
- **One name, one value.** You change a limit, a size or a mask in one place, and every use follows, the arrays it sizes among them: `var buffer [4 * KB]byte` grows when `KB` does.
- **No cost when the program runs.** The value is written into the program as a literal would be. There is nothing to compute at start-up and nothing to load, and the C compiler or LLVM sees a number it can fold further.
