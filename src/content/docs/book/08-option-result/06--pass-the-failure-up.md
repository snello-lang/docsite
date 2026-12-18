---
title: "8.6. ?: pass the failure up"
description: "x? gives the value inside an optional or a result, or returns the failure to the caller; how ? converts one error type to another."
---
`x?` inside a function yields the value inside `x`. When there is none, it returns early with the absent or failed case. The function's result type says which kind `?` handles:

- In a function returning `T?`, `x?` takes an optional and returns `None`.
- In a function returning `Result<T, E>`, it takes a `Result<U, E>` with the same error type and returns the `Err`.

```snello no_run title="copy.snello"
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# )
#
# struct ParseError {
# 	at int
# }
#
# struct Lexer {
# 	pos int
# }
#
# func (l mut Lexer) Next() Result<int, ParseError> {
# 	l.pos += 1
# 	return Ok(l.pos)
# }
#
# struct Parser {
# 	lex Lexer
# 	cur int
# }
#
func Copy(src ref string, dst ref string) Result<i64, io.Error> {
	in := os.Open(src)?                     // owned; closed by Drop on every exit path
	out := os.Create(dst)?
	n := io.Copy(mut out, mut in)?
	out.Close()?
	return Ok(n)
}

func (p mut Parser) advance() Result<(), ParseError> {
	p.cur = p.lex.Next()?
	return Ok(())
}
#
# func main() {
# 	fmt.Println(Copy("in.txt", "out.txt"))
# 	p := Parser{lex: Lexer{pos: 0}, cur: 0}
# 	fmt.Println(p.advance(), p.cur)
# }
```

The two kinds do not mix. `?` on a result inside a function returning an optional has nowhere to put the error, and the compiler says so: `? returns an io.Error to the caller, and size returns an int?`. To turn one into the other, use `??` and choose a value for the failing case, or use `match` and build the other kind.

## A different error type

A result whose error type differs from the function's passes through `?` when the function's error type has a place for it:

- the one variant of its enum whose only field has the error's type, so `Unreadable(cause io.Error)` takes an `io.Error` with nothing written;
- a trait value, when the function returns `Result<T, Error>`.

Anything else is refused with the reason: `? cannot pass on an error of type E1 from a function returning Result<T, E2>`. Convert it with a `MapErr` or a `match`. [? passes an error on](/book/17-errors/04--passes-an-error-on/) has the rule and its refusals.
