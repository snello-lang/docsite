---
title: "11.10. How a bound compiles"
description: "A call through a bound is a direct call: nothing is looked up when the program runs."
---
A call through a bound is a direct call. `TotalArea` is compiled once for `Circle` and once for `Rect`, as [How generics compile](/book/12-generics/04-how-generics-compile/) describes for any generic function. In the copy for `Circle`, the call `x.Area()` is a call of `Circle`'s own `Area`.

Nothing is looked up when the program runs. A bounded parameter costs nothing a hand-written function would not.
