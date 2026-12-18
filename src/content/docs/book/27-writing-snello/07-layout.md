---
title: "27.7. Layout"
description: "How Snello code is laid out: tabs, braces, one member per line in a type, and blank lines around a block that spans lines."
---
The layout is Go's: tabs, braces on the line of the statement they open, one statement per line.

A struct, an enum or a trait of two or more members is written one member per line, with a struct's field types in one column, so that each member can be read, and commented, on its own. One of a single member may stay on one line:

```snello
# package main
#
enum Value {
	Null
	Bool(bool)
	Number(string)
	String(string)
	Array([]Value)
	Object([]Field)
}

struct Field {
	Key   string
	Value Value
}

struct Text { text string }
#
# func main() {}
```

A blank line comes before and after a block that spans lines, unless the block opens or closes the block around it:

```snello
# package main
#
# import "fmt"
#
# const endArray byte = ']'
#
# struct reader {
# 	text string
# 	at   int
# }
#
# func (r mut reader) skipValue() Result<(), string> {
# 	r.at += 1
# 	return Ok(())
# }
#
# func (r mut reader) hasNextElement(close byte) Result<bool, string> {
# 	return Ok(r.text[r.at] != close)
# }
#
# func (r mut reader) elements() Result<ref string, string> {
start := r.at
r.skipValue()?

for r.hasNextElement(endArray)? {
	r.skipValue()?
}

return Ok(r.text[start:r.at])
# }
#
# func main() {
# 	r := reader{text: "123]".Clone(), at: 0}
# 	fmt.Println(r.elements())
# }
```
