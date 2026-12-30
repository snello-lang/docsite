---
title: "5.3. Copy types"
description: "Which types copy instead of moving: numbers, bool, and structs and enums made only of them, and how a type says it is Copy or NoCopy."
---
Numbers and `bool` are copied, not moved: `y := x` on an `int` leaves `x` usable.

A struct or enum whose fields are all of such types is a `Copy` type too. The compiler works this out from the fields, and nothing is declared:

```snello
# package main
#
enum Token {                                    // Copy: every payload is Copy
	Num(f64)
	Plus
	Minus
}
#
# func main() {
# 	t := Num(1)
# 	u := t
# 	v := t
# }
```

```snello
# package main
#
# enum Token {
# 	Num(f64)
# 	Plus
# 	Minus
# }
#
# struct Parser {
# 	cur Token
# }
#
# func main() {
# 	p := Parser{cur: Plus}
op := p.cur                                 // Token is Copy: a copy, not a move
# 	again := p.cur
# }
```

A struct with a string or a slice in it is not `Copy`, because those own memory. The rule to keep in mind: **if copying it would duplicate something that must be freed, it moves.**

A type may say it anyway: `struct Edge impl Copy { from, to int }`. The compiler then holds it to its word. A field that moves, or a `Drop` method, is reported at the declaration: `Edge does not implement Copy: field name has type string, which is not Copy`.

A type may also say the opposite: `struct Ticket impl NoCopy { number int }` moves, though it is made only of a number. [A value that is never copied](/book/27-writing-snello/09-a-value-that-is-never-copied/) shows when to write it.

[The standard traits](/book/11-traits/11-the-standard-traits/) has the other traits a type can list this way.
