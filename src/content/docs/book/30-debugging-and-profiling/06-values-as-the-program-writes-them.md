---
title: "30.6. Values as the program writes them"
description: "Snello's support shows a value as the program writes it, in either debugger:"
---
Snello's support shows a value as the program writes it, in either debugger:

```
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

A string is its text; a slice its length, and its elements when it is opened, `frame variable xs` in lldb, which gdb prints at once, `xs = len=3 = {1, 2, 3}`; an option `Some(v)` or `None`; a result `Ok(v)` or `Err(e)`; an enum its case and fields; a map its count. A value of a struct is its fields. The types are named as the compiler names them in the code it writes, `sn_int`, which the runtime's header defines, `sn_opt_int` and `sn_slice_int`, which the compiler makes for each type, and that is how the formatters read them. Without the support a debugger still names an enum's case, `tag = sn_case_5_Shape_Rect`, the length of the enum's name before it, and shows the rest as their parts: a string as its `ptr`, `len` and `cap`.

A string's text is read up to the debugger's own limit for a summary, and a slice's elements up to its limit for children, so that a value not yet set, whose length is any number, never reads more than that.
