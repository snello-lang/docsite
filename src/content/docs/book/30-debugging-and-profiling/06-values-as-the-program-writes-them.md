---
title: "30.6. Values as the program writes them"
description: "How Snello's debugger support shows strings, slices, options, results, enums, maps and structs, and what a debugger shows without it."
---
Snello's support shows a value as the program writes it, in either debugger:

```text
(lldb) frame variable
(Point) p = {
  x = 3
  y = 4
}
(sn_string) name = "snello"
(sn_opt_int) o = Some(5)
(sn_slice_int) xs = len=3
(Shape) sh = Rect(2, 3)
(sn_res_int_string) r = Ok(4)
```

| Value | Shown as |
|---|---|
| a string | its text |
| a slice | its length, and its elements when it is opened, `frame variable xs` in lldb; gdb prints them at once, `xs = len=3 = {1, 2, 3}` |
| an option | `Some(v)` or `None` |
| a result | `Ok(v)` or `Err(e)` |
| an enum | its case and fields |
| a map | its count |
| a struct | its fields |

The types are named as the compiler names them in the code it writes. `sn_int` is defined by the runtime's header; `sn_opt_int` and `sn_slice_int` are made by the compiler for each type. That is how the formatters read them.

Without the support, a debugger still names an enum's case, `tag = sn_case_5_Shape_Rect`, with the length of the enum's name before it. It shows the rest as their parts: a string as its `ptr`, `len` and `cap`.

A string's text is read up to the debugger's own limit for a summary, and a slice's elements up to its limit for children. So a value not yet set, whose length is any number, never reads more than that.
