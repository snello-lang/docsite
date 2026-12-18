---
title: "3.7. Control flow"
description: "if, for and its range forms, break and continue, match in place of switch, if as an expression, binding an optional, defer and spawn."
---
`if`, `for`, `break`, `continue`, `return` and `defer` take braces, and no parentheses around their conditions.

## No switch: match

Snello has no `switch`. `match` does its work, as [Match](/book/04-structs-enums-match/04-match/) shows:

- on a value, `match x { 1 | 2 => ... }`, checking that every case is covered;
- with no value, on conditions, `match { x > 0 => ... }`, taking the first that holds.

The word `switch` is reserved, and the compiler says so when it meets one.

## if

An `if` may start with a statement: `if x := f(); x > 0 {`.

`if` is also an expression when every branch yields a value, and then the `else` is required:

```snello
# package main
#
# func pattern(p ref string, ci bool) string {
pat := if ci { "(?i)" + p } else { p.Clone() }
# 	return pat
# }
#
# func main() {
# 	pattern(ref "word", true)
# }
```

`if x := opt {`, a short declaration followed directly by `{`, is a binding, not an init statement. It binds `x` when the optional `opt` holds a value, and skips the block when it does not. The `;` tells the two forms apart. [Option and Result](/book/08-option-result/) covers optionals.

## for

`for` has three forms:

| Form | Runs |
|---|---|
| `for {` | forever |
| `for cond {` | while the condition holds |
| `for i := 0; i < n; i += 1 {` | with a counter |

And a range form:

| Form | Yields |
|---|---|
| `for i := range xs` | the indexes |
| `for i, x := range xs` | the indexes and the elements |
| `for k, v := range m` | the keys and the values |
| `for x := range ch` | the values received from a channel |
| `for range ch` | receives the values and discards them |

```snello
# package main
#
# import "fmt"
#
# struct Tree {
# 	values map[int]string
# }
#
# func (t mut Tree) Insert(k int, v string) {
# 	t.values[k] = v
# }
#
# func parse(s ref string) int? {
# 	n := 0
for i := 0; i < len(s); i += 1 {
	c := s[i]
	if c < '0' || c > '9' { return None }
	n = n*10 + int(c - '0')
}
# 	return Some(n)
# }

# func main() {
# 	parse(ref "42")
# 	t := Tree{}
for _, k := range []int{5, 3, 8, 1, 4} { t.Insert(k, fmt.Sprint(k)) }
# }
```

A range also runs over an iterator: any value with a `Next` method that returns the next item, or `None`.

A range runs over a collection lent, too, through the method that gives its iterator. It calls the collection's `Iter`, or `IterMut` for one lent with `mut`:

- `for i, v := range ref a` walks an arena, as [Walking an arena](/book/13-arenas-and-indices/04-walking-an-arena/) shows;
- `for v := range ref s` walks a set, as [Deques and sets](/book/09-collections/04-deques-and-sets/) shows.

## break and continue

`break` ends the innermost loop, and `continue` goes to its next iteration, wherever they stand inside it. A `match` or a `select` is not a loop and does not catch them. Outside a loop, both are errors.

## defer

`defer` runs a call when the enclosing function ends: by a return, after the return value is computed, or by a panic.

- The arguments are evaluated where the `defer` stands.
- The exception is a variable lent to a `ref` parameter: the call reads it as it is when the call runs. [Deferred calls](/book/06-borrows/05-how-long-a-borrow-lives/#deferred-calls) says why.
- Several deferred calls run last first, as in Go. [Dropping](/book/05-ownership/07-dropping/) says how they run beside the drops of values.

## spawn

`spawn f(x)` starts a task running the call. [Concurrency](/book/10-concurrency/) covers it.

`defer` and `spawn` both take a call and nothing else.
