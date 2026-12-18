---
title: "23.5. What it costs"
description: "What a default field value costs when the program runs: nothing, since the compiler writes each default into the literal."
---
Nothing at run time. A literal is written with every field it leaves out set to the default's value. The compiler computes that value and writes it, as it writes a constant.

In a package variable, `var global = Options{port: 9}`, that value is part of the program's data, as any constant literal is.

Nothing runs to make a default, and nothing is allocated for one.
