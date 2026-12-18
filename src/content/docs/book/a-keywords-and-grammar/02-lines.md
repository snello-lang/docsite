---
title: "A.2. Lines"
description: "Where a line ends a statement, and how to break a long call or a method chain across lines."
---
A statement ends at the end of its line when the line ends in:

- a name or a literal;
- `)`, `]`, `}`, `?`, `>` or `>>`;
- `return`, `break` or `continue`.

A keyword selected after a dot is a name, so `d := f.default` ends its line as `d := f.name` does.

Otherwise the statement continues on the next line. So a long call breaks after a comma or an opening bracket, and a method chain breaks after the dot:

```snello title="lines.snello"
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# enum Token {
# 	Num(f64)
# }
#
# func number(text ref string) Result<Token, strconv.Error> {
return strconv.ParseFloat(text).
	Map(func(v f64) Token { return Num(v) })
# }
#
# func main() {
# 	fmt.Println(number("2.5").IsOk(), number("x").IsOk())
# }
```

Because a line may end in `>`, a comparison or a shift keeps its right operand on the same line as the operator.
