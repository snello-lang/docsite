---
title: "4.2. Enums"
description: "Declaring an enum and its variants, building values, methods and traits on an enum, generic enums, and what an enum is not."
---
An enum holds exactly one of its variants at a time:

```snello
# package main
#
# struct Session {
# 	id string
# }
#
enum State {
	Closed
	Connecting(attempt int)
	Open(session Session)
	Draining(session Session, ticks int)
	Failed(reason string)
}

enum Token {
	Num(f64)
	Plus
	Minus
	EOF
}
#
# func main() {
# 	s := Connecting(1)
# 	t := Num(2)
# }
```

An enum lists its variants, each on a line of its own, or on one line with a semicolon between them: `enum Light { Red; Green }`.

- A variant is a bare name, or a name with fields in parentheses.
- Fields may be named, as in `Connecting(attempt int)`, or just typed, as in `Num(f64)`.
- A value is built by naming the variant: `Closed`, `Connecting(1)`, `Open(sess)`.

An enum value holds exactly the fields of the variant it is, and `match` is the only way to reach them. A state that is `Closed` has no session to read, and the compiler makes sure no code tries.

An enum whose payloads are all plain values, like `Token` above, is a `Copy` type: assigning it copies, as a number does. One that holds a string or a pointer is moved, like any owned value. [Copy types](/book/05-ownership/03-copy-types/) has the rule.

## Recursive enums

Enums can be recursive through an owned pointer, which is how a tree-shaped value is written:

```snello
# package main
#
# enum Token {
# 	Num(f64)
# 	Plus
# 	Minus
# 	EOF
# }
#
enum Expr {
	Lit(f64)
	Neg(*Expr)                                  // *T: an owned heap pointer
	Bin(op Token, lhs *Expr, rhs *Expr)
}
#
# func main() {
# 	e := Bin(Plus, &Lit(1), &Neg(&Lit(2)))
# }
```

`*Expr` is a pointer to a heap value with one owner, created with `&expr`. [Owned pointers](/book/07-owned-pointers/) covers it.

## The built-in enums

Two enums are built into the language:

- `T?`, an optional value, with the variants `Some(x)` and `None`;
- `Result<T, E>`, with `Ok(x)` and `Err(e)`.

[Option and Result](/book/08-option-result/) covers them. Under `match` they are ordinary enums.

## Methods and traits on an enum

An enum takes methods as a struct does, with a receiver lent `ref` or `mut`, or taken by value. The body reaches the fields of the variant through `match`, as `Error` below does. What an enum implements is listed after its name, as for a struct:

```snello
# package main
#
enum Token impl Copy, Eq {
	Num(f64)
	Plus
	Minus
	EOF
}

enum ConfigError impl Error {
	Missing(key string)
	BadValue(key string, value string)
}

func (e ref ConfigError) Error() string {
	return match e {
		Missing(k)     => "missing " + k,
		BadValue(k, v) => "bad value for " + k + ": " + v,
	}
}
#
# func main() {
# 	e := BadValue("port", "eighty")
# }
```

The compiler checks the list: a trait named there is implemented, or the declaration is an error.

### Derived traits

For the standard traits, a method need not be written. `Eq`, `Ord`, `Clone` and `Hash`, listed without their method, are derived variant by variant whenever every field has the trait, as they are derived field by field for a struct.

A derived `Cmp` orders two values:

1. by the variant's place in the declaration first, an earlier variant less than a later one;
2. then, for two values of one variant, by their fields in order.

So with `enum Grade impl Ord { Fail; Pass(score int); Honors(score int, note string) }`, every `Fail` is less than every `Pass`, and `Pass(1)` is less than `Pass(2)`.

### Traits an enum has without listing them

An enum has two of the standard traits without listing them:

- **Equality and hashing.** `==` compares any two values of an enum whose fields compare: the variants first, then the fields. Such an enum hashes the same way, so it keys a map as it is: `map[State]int{}`. A struct compares and hashes only by listing `Eq` and `Hash`.
- **`Copy`**, by structure, as the start of this page says. Listing it makes the intent visible and checked, and the error names the field in the way: `E does not implement Copy: variant B has a field of type string, which is not Copy`.

### Drop

A type with a `Drop` method is never `Copy`, and an enum may have one:

```snello
# package main
#
# import "fmt"
#
enum Note impl Drop {
	Quiet
	Loud(s string)
}

func (n mut Note) Drop() { fmt.Println("the note is gone") }
#
# func main() {
# 	n := Loud("hello")
# }
```

```text
the note is gone
```

`Drop` runs when the value goes out of scope, whatever its variant, and the fields of the variant are dropped after it. [Dropping](/book/05-ownership/07-dropping/) covers `Drop`.

### Printing an enum

An enum prints as it is written in a program, a string field quoted: `fmt.Println(Connecting(2), Closed, Open("s1", 3))` prints `Connecting(2) Closed Open("s1", 3)`. `%v` prints the same.

An enum that lists `fmt.Stringer` and writes `String` prints what `String` returns, as any type that lists it does.

## Generic enums

An enum may take type parameters, as a struct and a function may. [Generic enums](/book/12-generics/03-generic-enums/) has more:

```snello
# package main
#
enum Tree<T> {
	Leaf(v T)
	Branch(left *Tree<T>, right *Tree<T>)
}

func sum(t ref Tree<int>) int {
	return match t {
		Leaf(v)       => v,
		Branch(l, r)  => sum(l) + sum(r),
	}
}
#
# func main() {
# 	t := Branch(&Leaf(1), &Leaf(2))
# 	sum(ref t)
# }
```

The type argument comes from the fields a value is built with: `Leaf(3)` is a `Tree<int>`.

A variant with no field of the parameter's type cannot say what the argument is. It takes it from where it is used: a declared type, a parameter or a return. `var head *Node? = None` is typed, and `None` on its own is `cannot tell the type of None here; the context gives it no type`.

`T?` and `Result<T, E>` are generic enums the library declares, which is why they behave as the enums here do:

- `enum Option<T> { Some(v T); None }`, with `T?` as its spelling;
- `enum Result<T, E> { Ok(v T); Err(e E) }`.

## Variants as names

A variant is a value when it has no fields, `Closed`, and a constructor when it has, `Connecting(1)`: the name followed by the fields, in the order of the declaration.

- The field names in a declaration, `Connecting(attempt int)`, are for the reader and for the error messages.
- A value is built by position: `Connecting(attempt: 1)` is not a form.
- A pattern binds by position too: `Connecting(n)`.

A variant with fields is not a function value. `xs.Map(Connecting)` is refused with `Connecting has fields and must be written Connecting(...)`. The way to pass one is a closure: `func(n int) State { return Connecting(n) }`.

The variants of an enum from another package are named through the package when used as values: `io.NotExist`. They may be bare in a pattern on a value of that enum, as [Match](/book/04-structs-enums-match/04-match/) says.

One enum is predeclared: `Ordering`, with the variants `Less`, `Equal` and `Greater`. `Cmp` returns it, and a comparison reads `a.Cmp(ref b) == Greater`.

## What an enum is not

An enum is not a number. There is no `iota` and no conversion: `int(Red)` on `enum Color { Red; Green }` is `cannot convert Color to int`.

An enumeration that is a number with names, such as a port, a flag word or a code from the system, is a type declared over the number, with constants, as Go writes it: `type Color int` and `const Red Color = 0`. [A new type over another](/book/04-structs-enums-match/03-a-new-type-over-another-type/) covers declared types.

The fields of a value are reached through `match` or an `if` binding, and nowhere else. There is no `s.attempt`, since the value may not be a `Connecting`, and the compiler does not guess.

A `match` that leaves a variant out is refused, with the variant named: `this match does not cover Connecting(_)`. That is the point of writing an enum: every place that takes the value apart is checked against every shape the value can have.
