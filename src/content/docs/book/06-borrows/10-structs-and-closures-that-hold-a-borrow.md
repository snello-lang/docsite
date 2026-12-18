---
title: "6.10. Structs and closures that hold a borrow"
description: "A struct with a ref or mut field, or a closure that captures by borrow, is itself a borrow: where it may go, and where it may be passed."
---
A struct with a `ref` or `mut` field is itself a borrow. It can be built and used inside a function and dropped before the function returns, which is exactly what a lexer needs:

```snello ignore
struct Lexer {
	src ref string          // the Lexer is therefore a borrow
	pos int
}

func Parse(src ref string) Result<Expr, ParseError> {
	p := Parser{lex: Lexer{src: src, pos: 0}, cur: EOF}
	...
}
```

## Where a struct that holds a borrow may go

- **It is returned only as a borrow is**, tied to what the signature says. So `NewLexer(src ref string) Lexer` is fine, and `text.Fields()` can return a slice of views that borrows `text`.
- **It cannot be stored behind a pointer, or sent.** The compiler reports it where the type is written: `a pointer cannot hold Lexer, which holds a borrow`, as it reports `a channel cannot carry a borrow`.
- **A slice or a map of lexers is a borrow**, as each lexer is ([Slices of borrows](/book/06-borrows/11-slices-of-borrows/)).
- **It may be a type argument**, and the instance holds its borrow under the same rules. An iterator over a deque is one, and so is every adapter over it ([Iterators](/book/31-iterators/)).

## Closures that hold a borrow

A closure that reads a local that is not `Copy`, or assigns a local, captures it by borrow. It is then a borrow in the same way. It may be passed to a call, or bound to a variable and called. It may not be stored in a field, slice or map or behind a pointer, sent, spawned or returned.

- **A `Copy` value the closure only reads** is copied in when the closure is made. The closure holds no borrow, and may go anywhere. `adder(10)` returns `func(x int) int { return x + offset }`, and `snap := func() int { return n }` keeps the `n` of that moment, whatever is assigned to `n` after.
- **A function value is never copied in**, since what it borrows is known by the variable holding it, not by its type. So a closure calling another closure borrows it.
- **A closure that captures nothing** may go anywhere too.
- **A closure that moves what it captures** owns it. It will be allowed everywhere once the compiler copies moved values into the closure; until then it counts as a borrow of what it captures.
- **A variable bound to a closure holds its borrows.** `g := func() { xs.Push(1) }` keeps `xs` lent `mut` until the last use of `g`.

A `counter()` that returns a closure incrementing a local is rejected. The closure assigns the local, which dies when `counter` returns. Put the state in a struct with a method instead.

## Passing a closure to a function

A closure that borrows may be passed to a function that calls it while it runs, as `SortBy` does:

```snello title="sortby.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
# 	xs := []int{5, 1, 3}
bias := "ab".Clone()
xs.SortBy(func(a ref int, b ref int) bool { return *a + bias.Len() < *b }) // fine: SortBy only calls it
# 	fmt.Println(xs)
# }
```

It may not be passed to a function that keeps it, one whose body stores it somewhere that outlives the call:

```snello compile_fail title="keeper.snello"
# package main
#
# import (
# 	"fmt"
# )
#
struct Keeper { f func() string }

func store(k mut Keeper, f func() string) { k.f = f }

func main() {
	k := Keeper{f: func() string { return "".Clone() }}
	{
		s := "hello".Clone()
		r := ref s
		store(mut k, func() string { return (*r).Clone() }) // ERROR "closure captures r by borrow, and store keeps it after the call"
	}
	fmt.Println(k.f())                                       // would read s, dropped at the brace
}
```

Nothing in `store`'s signature says it keeps `f`: the compiler reads it from the body. A function keeps a parameter of a function type, or of a type parameter's type, when it, in its own body or in a closure written inside it:

- stores it in a field, an element, a map or a variant, or behind a pointer with `&`;
- returns it, sends it or spawns it;
- gives it to another variable;
- passes it to a function that keeps it.

Calling it keeps nothing. Giving the parameter to another variable counts as keeping it, however the variable is then used. So a wrapper that aliases its callback, `g := f; g()`, keeps it; call the parameter directly instead. The message names the line that keeps it.

A closure that borrows nothing, or captures only by copy, may be kept.

A call through a function value cannot see which body it reaches. So:

- a function that keeps a parameter can only be called by name, not used as a value;
- a closure cannot keep its own parameter;
- a type's method may keep no more than its trait's declaration of it.
