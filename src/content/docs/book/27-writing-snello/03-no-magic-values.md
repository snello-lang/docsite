---
title: "27.3. No magic values"
description: "A character, a string or a number that means something in the code is a named constant at the top of the file, with the name its specification gives it…"
---
A character, a string or a number that means something in the code is a named constant at the top of the file, with the name its specification gives it where it has one:

```snello ignore
// The structural characters of JSON text, named as RFC 8259 names them.
const beginObject byte = '{'
const valueSeparator byte = ','

// The literal names of JSON text.
const literalNull = "null"
```

A constant is no pattern, since `match c { open => ... }` would read as either the constant or a new name; the compiler says so, `open is a constant, not a pattern: write its value, or a guard, _ if x == open`. Where several arms would compare with constants, the match is written on conditions, as Go writes `switch { case c == beginObject: }`, which reads as the list it is; a guard suits a single arm among patterns:

```snello ignore
c := r.peek()
match {
	c == quotationMark => ...,
	c == beginObject => ...,
	c == literalNull[0] => ...,
	_ => ...,
}
```

What stays as a literal is what is its own definition: the escape table of a string, `e == 'n' => '\n'`, and the digits of a number.
