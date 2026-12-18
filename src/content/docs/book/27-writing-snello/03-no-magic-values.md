---
title: "27.3. No magic values"
description: "A value that means something is a named constant at the top of the file, and a match on constants is written on conditions."
---
A character, a string or a number that means something in the code is a named constant at the top of the file. It takes the name its specification gives it, where it has one:

```snello
# package main
#
// The structural characters of JSON text, named as RFC 8259 names them.
const beginObject byte = '{'
const valueSeparator byte = ','

// The literal names of JSON text.
const literalNull = "null"
#
# func main() {}
```

A constant is no pattern, since `match c { open => ... }` would read as either the constant or a new name. The compiler says so: `open is a constant, not a pattern`, followed by `write its value, or a guard, _ if x == open`.

Where several arms would compare with constants, write the match on conditions, as Go writes `switch { case c == beginObject: }`. It reads as the list it is. A guard suits a single arm among patterns:

```snello
# package main
#
# import "fmt"
#
# const quotationMark byte = '"'
# const beginObject byte = '{'
# const literalNull = "null"
#
# struct reader {
# 	text string
# 	at   int
# }
#
# func (r ref reader) peek() byte { return r.text[r.at] }
#
# func main() {
# 	r := reader{text: "{}", at: 0}
c := r.peek()
match {
	c == quotationMark => fmt.Println("a string"),
	c == beginObject => fmt.Println("an object"),
	c == literalNull[0] => fmt.Println("null"),
	_ => fmt.Println("another value"),
}
# }
```

What stays a literal is what is its own definition: the escape table of a string, `e == 'n' => '\n'`, and the digits of a number.
