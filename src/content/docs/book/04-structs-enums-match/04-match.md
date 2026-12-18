---
title: "4.4. Match"
description: "Taking a value apart with match: arms and patterns, guards, arm bodies, match on conditions, and the if binding."
---
`match` takes a value apart. Here it describes each variant of the `State` enum from [Enums](/book/04-structs-enums-match/02-enums/):

```snello
# package main
#
# import "fmt"
#
# struct Session {
# 	id string
# }
#
# enum State {
# 	Closed
# 	Connecting(attempt int)
# 	Open(session Session)
# 	Draining(session Session, ticks int)
# 	Failed(reason string)
# }
#
func (s ref State) Describe() string {
	return match s {
		Closed            => "closed",
		Connecting(n)     => fmt.Sprintf("connecting (attempt %d)", n),
		Open(sess)        => "open " + sess.id,
		Draining(sess, t) => fmt.Sprintf("draining %s for %d ticks", sess.id, t),
		Failed(r)         => "failed: " + r,
	}
}
#
# func main() {
# 	s := Connecting(2)
# 	s.Describe()
# }
```

`match value { arms }` compares the value against each arm's pattern, in order, and runs the first that fits.

- An arm is `pattern => body`, ended by a comma or by the end of the line.
- A variant pattern binds the variant's fields to new names: in the `Open(sess)` arm, `sess` is the session inside the state.
- A `match` is an expression when every arm yields a value, so `return match s { ... }` is the whole function body.

A `match` is exhaustive. If `State` gained a variant, every `match` on it without a `_` arm would stop compiling until the new case is handled. The error names the missing variant.

## Patterns

| Pattern | Matches | Example |
|---|---|---|
| Literal | that value | `'+'`, `0`, `-1`, `"-i"` |
| Range | a value in the range, both ends included | `'0'..='9'` |
| Variant | that variant, binding its fields | `Connecting(n)`, `Bin(Plus, l, r)` |
| Name | anything, bound to the name | `t`, `sess` |
| Wildcard | anything, bound to nothing | `_` |
| Tuple | each element against its pattern | `(Open(sess), Shutdown)` |
| Alternatives | any of the patterns | `Plus \| Minus` |
| Guard | the pattern, and then a condition | `Connecting(n) if n < 3` |

A name in a pattern is a variant when a variant of that name is in sight, and a binding otherwise.

The variants of an enum from another package are named through the package, `io.NotExist`. They may be bare when the value matched is of that enum: `match e.Kind() { NotExist => ..., Permission => ... }` reads as it would inside `io`, since the type of the value matched says which enum the names belong to. A name that is no variant of it binds, as any name would.

Patterns nest: `Bin(Plus, l, r)` matches a `Bin` whose first field is `Plus`, and binds the other two.

## A transition table

Matching on a tuple of two enums writes a state machine's transition table in one place:

```snello
# package main
#
# struct Session {
# 	id string
# }
#
# enum State {
# 	Closed
# 	Connecting(attempt int)
# 	Open(session Session)
# 	Draining(session Session, ticks int)
# 	Failed(reason string)
# }
#
# enum Event {
# 	Dial
# 	Connected(session Session)
# 	Timeout
# 	Shutdown
# 	Fail(message string)
# }
#
func step(s State, ev Event) State {
	return match (s, ev) {
		(Closed, Dial)                       => Connecting(1),
		(Connecting(n), Timeout) if n < 3    => Connecting(n + 1),
		(Connecting(_), Timeout)             => Failed("gave up"),
		(Connecting(_), Connected(sess))     => Open(sess),
		(Open(sess), Shutdown)               => Draining(sess, 5),
		(Draining(_, _), Timeout)            => Closed,
		(Open(_), Fail(m))                   => Failed(m),
		(Failed(_), Dial)                    => Connecting(1),
		(s, _)                               => s,
	}
}
#
# func main() {
# 	s := Closed
# 	s = step(s, Dial)
# 	s = step(s, Connected(Session{id: "s1"}))
# }
```

Arms are tried in order:

- The guarded `Connecting(n) if n < 3` must come before the plain `Connecting(_)`.
- The last arm, `(s, _)`, catches every pair not handled above it, and hands the state back unchanged.

## Guards

A guard runs whether or not its arm is taken: when it fails, the next arm is tried. So a guard reads, and never moves a value declared before it. A name it declares itself, inside a closure or a block it calls, is its own.

- `Some(v) if read(v) > 0` lends `v`, and is fine.
- `Some(v) if eat(v)`, where `eat` takes its string, is refused, since the arms after it would find `v` gone: `cannot move v in a match guard: it runs whether or not its arm is taken; lend it with ref`.

## Arm bodies

The body of an arm is an expression, a block, or a single statement:

```snello
# package main
#
# enum Token impl Copy, Eq {
# 	Num(f64)
# 	Plus
# 	RParen
# 	EOF
# }
#
# enum Expr {
# 	Lit(f64)
# }
#
# enum ParseError {
# 	Unexpected(got Token, pos int)
# 	BadChar(c byte, pos int)
# }
#
# struct Lexer {
# 	src string
# 	pos int
# }
#
# func (l mut Lexer) number(c byte) f64 {
# 	return f64(c - '0')
# }
#
# func (l mut Lexer) Next() Result<Token, ParseError> {
# 	if l.pos >= len(l.src) {
# 		return Ok(EOF)
# 	}
# 	c := l.src[l.pos]
# 	l.pos += 1
match c {
	'+' => return Ok(Plus),
	'0'..='9' => return Ok(Num(l.number(c))),
	_ => return Err(BadChar(c, l.pos - 1)),
}
# }
#
# struct Parser {
# 	lex Lexer
# 	cur Token
# }
#
# func (p mut Parser) advance() Result<(), ParseError> {
# 	p.cur = p.lex.Next()?
# 	return Ok(())
# }
#
# func (p mut Parser) factor() Result<Expr, ParseError> {

match p.cur {
	Num(v) => { p.advance()?; return Ok(Lit(v)) },
	RParen => p.advance()?,
	t      => return Err(Unexpected(t, p.lex.pos)),
}
# 	return Err(Unexpected(p.cur, p.lex.pos))
# }
#
# func main() {
# 	p := Parser{lex: Lexer{src: "1+2", pos: 0}, cur: EOF}
# 	p.advance()
# 	p.factor()
# }
```

Because a comma ends the arm, a `return` inside an arm carries one expression. To return several values, return a tuple: `return (n, right)`.

A `match` whose arms all return or yield nothing is a statement.

## Match on conditions

A `match` with no value takes conditions instead of patterns. The arms are tried in order, and the first whose condition holds runs. It is what Go writes as a `switch` with no value, and what an `if` and `else if` chain does, laid out as a table:

```snello
# package main
#
func grade(score int) string {
	return match {
		score >= 90 => "A",
		score >= 80 => "B",
		score >= 70 => "C",
		_           => "F",
	}
}
#
# func main() {
# 	grade(85)
# }
```

Each arm's condition is a `bool`. Its body is what any arm's is: an expression, a block, or one statement, `return`, `break` and `continue` among them:

```snello
# package main
#
# func main() {
# 	readings := []int{3, -1, 4, 0, 5}
# 	total := 0
for _, n := range readings {
	match {
		n < 0  => continue,
		n == 0 => break,
		_      => total += n,
	}
}
# }
```

The arm `_` is required, and comes last. The compiler cannot tell whether a list of conditions covers every case, so the arm for when none holds is written out: `_ => {}` when nothing is to happen. An `if` chain that forgets its `else` leaves this unsaid.

- A match without the arm `_` is refused: `a match with no value needs a last arm _ => ..., for when no condition holds`.
- An arm after it would never run, and is refused too.
- An arm is its condition alone: two conditions are joined with `&&`, not with a guard.
- A condition is a guard on the arm `_`, so it moves nothing, for the reason in [Guards](#guards).
- The arms themselves are paths of their own, as the branches of an `if` are. So a value one arm moves cannot be used after the `match`, unless that arm gave it a new value.

Snello has no `switch`. `match x { ... }` branches on what a value is, and `match { ... }` on which condition holds. Between them they do what a `switch` does, as expressions, with every case accounted for.

## Binding without a match

When only one variant matters, an `if` binding is shorter than a two-arm `match`:

```snello ignore
if parent := t.nodes[id].parent {
	t.nodes[parent].children.RemoveValue(id)
}
if (k, v) := line.SplitOnce("=") { ... }
```

The block runs with `parent` bound when the optional holds a value. The left side may be a name, `_`, a tuple of them, or a variant pattern such as `Some(n)`.

[Option and Result](/book/08-option-result/) covers `T?` and the `??` operator, which unwraps or runs an else: `n := take(mut s.head) ?? return None`.
