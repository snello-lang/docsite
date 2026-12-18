---
title: "18.6. How this stays memory safe without a collector"
description: "The rule only refuses programs: nothing runs at run time, every Drop runs on a built value, and no garbage collector is involved."
---
The rule only refuses. The programs it refuses are those that made an empty value, which nothing could use safely, and a program it accepts means what it says.

- No check runs when the program does, and no value grows a flag.
- Every `Drop` runs on a value that was built, by its type's constructor or by a literal, never on a zero a declaration made. Outside its package, a literal of such a type cannot leave a field out.
- `replace` takes its place as any `mut` borrow does, and leaves a valid value in it in the same step.
- Every value still has one owner and is freed by its `Drop`. No collector is involved.
