---
title: "23.5. What it costs"
description: "Nothing at run time."
---
Nothing at run time. A literal is written with every field it leaves out set to the default's value, computed by the compiler, as a constant is written. In a package variable, `var global = Options{port: 9}`, that value is part of the program's data, as any constant literal is. Nothing runs to make a default, and nothing is allocated for one.
