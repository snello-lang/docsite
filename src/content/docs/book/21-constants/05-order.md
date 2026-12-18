---
title: "21.5. Order"
description: "The constants at the top level of a package may be declared in any order and in any of its files: Greeting above uses Name, declared after it, and a…"
---
The constants at the top level of a package may be declared in any order and in any of its files: `Greeting` above uses `Name`, declared after it, and a constant may have a type declared after it, `const N Count = 4` before `type Count int`. The compiler computes each constant the first time something needs it. A constant that needs its own value, by itself or through others, is refused with the chain:

```snello ignore
const A = B + 1  // initialization cycle: A refers to B, B refers to A
const B = A * 2
```

A constant inside a function sees only what is declared before it, as a variable there does. `const _ = KB * 4` is checked like any other and written nowhere.

A package variable declared without a type takes the type of its value, which is known once its declaration has been checked, in the order of the files. `var twice = limit * 2` before `var limit = 3` is refused, `limit is used before its type is known: declare limit before this, or with its type`. Declare `limit` first, or with its type, `var limit int = 3`.
