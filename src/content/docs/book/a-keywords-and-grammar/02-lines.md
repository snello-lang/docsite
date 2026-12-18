---
title: "A.2. Lines"
description: "A statement ends at the end of its line when the line ends in a name, a literal, ), ], }, ?, > or >>, or one of return, break and continue."
---
A statement ends at the end of its line when the line ends in a name, a literal, `)`, `]`, `}`, `?`, `>` or `>>`, or one of `return`, `break` and `continue`. A keyword selected after a dot is a name, so `d := f.default` ends its line as `d := f.name` does. Otherwise the statement continues on the next line, so a long call breaks after a comma or an opening bracket, and a method chain breaks after the dot:

```snello ignore
return strconv.ParseFloat(text).
	Map(func(v f64) Token { return Num(v) })
```

Because a line may end in `>`, a comparison or a shift keeps its right operand on the same line as the operator.
