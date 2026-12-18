---
title: "4.3. A new type over another: type"
description: "Declaring a new type over another with type Name T: what it keeps of the type under it, what it does not, and why Snello has no alias."
---
`type Name T` declares a new type whose values are made as `T`'s are, but which is a type of its own. It is what Go's `type Celsius float64` is, and it is the only thing `type` declares in Snello:

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# struct Point {
# 	X int
# 	Y int
# }
#
type ID int
type Celsius f64 impl fmt.Stringer      // what it lists comes after the type
type Pos Point                          // over a struct: the same fields, Pos{X: 1, Y: 2}
#
# func (c ref Celsius) String() string { return strconv.FormatFloat(f64(*c), 1) + "°C" }
#
# func main() {
# 	p := Pos{X: 1, Y: 2}
# }
```

## A new type is not the type under it

An `ID` is never an `int`. The compiler refuses to mix them, and a value moves between the two only through a conversion written with the type's name:

```snello ignore
type ID int

n := 4
var a ID = n        // error: a is an ID, and n is an int
var b ID = 3        // a constant takes the type it is given
c := ID(n)          // int to ID
d := int(c)         // ID to int
print(c == n)       // error: the two sides of == differ: c is an ID, and n is an int
```

Converting a value that is not `Copy`, a string or a struct that owns one, moves it, as passing it to a function does.

## What it keeps, and what it does not

A new type keeps how its values work:

- A type over a number has the number's operators and comparisons. `ID(3) + ID(4)` is an `ID`, `a < b` compares two, an `ID` keys a map, and printing one prints the number.
- A type over a struct has the struct's fields: it is built as `Pos{X: 1, Y: 2}` and read as `p.X`.

It does not keep the methods written for the type under it. Convert to reach them:

```snello compile_fail
# package main
#
struct Point {
	X int
	Y int
}

func (p ref Point) Sum() int { return p.X + p.Y }

type Pos Point

# func main() {
p := Pos{X: 1, Y: 2}
p.Sum()             // error: a Pos has no Sum
Point(p).Sum()      // 3
# }
```

It has what is written for it: its own methods, and the traits it lists after its type:

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
type Celsius f64 impl fmt.Stringer

func (c ref Celsius) String() string { return strconv.FormatFloat(f64(*c), 1) + "°C" }
#
# func main() {
# 	c := Celsius(21.5)
# }
```

A reflecting function sees it as its own type too: in a `match` on a type, a `Celsius` takes the arm for `Celsius`, never the one for `f64`. [Which type: match T](/book/24-reflection/02-which-type-match-t/) shows such a match.

## When to declare one

Declare a new type:

- to give a number or a string a meaning the compiler checks: an identifier that must not be mixed with a count, a unit, or a key of one kind;
- to give it methods, as `time.Duration` is an `i64` with `String`.

## How `type` differs from Go's

Go's `type` does three things. Snello's does the first of them only:

- **A new type over another,** `type Celsius float64`: the same in Snello, `type Celsius f64`.
- **A struct or an interface,** `type Node struct { ... }`, `type Shape interface { ... }`. Snello spells each with a keyword of its own: `struct Node { ... }`, `enum State { ... }`, `trait Shape { ... }`. [Traits](/book/11-traits/) covers traits. Go's spelling is refused, with Snello's: `a struct or enum declaration is spelled 'struct Node {' or 'enum Node {'`, and `an interface is a trait, spelled 'trait Shape { ... }'`.
- **An alias,** `type Name = Other`, a second name for one type. Go added it so that a type could move from one package to another without breaking the code that names it. Snello has none: `type Name = Other` is `expected type, found '='`.

A name in Snello is one type, so a reader who sees two names sees two types. The only aliases are predeclared: `byte` is `u8` and `rune` is `i32`, the same type under two names, as in Go.

## Why one meaning is the better design

- **The first word says what is declared.** In Go, `type Shape` may go on to a struct, an interface, a function type, another type or `=`, and the reader learns which further along the line. In Snello, `struct`, `enum`, `trait` and `type` each begin one kind of declaration. So a reader scanning a file, and a search for `trait Shape`, find a declaration by its first word.
- **Two names are always two types.** Go's `type Celsius float64` and `type Celsius = float64` differ by one character and mean the opposite. The first is a type the compiler keeps apart from `float64`. The second is `float64` itself, which takes any `float64` with no conversion, so a reader of Go must find the `=` to know whether a name protects anything. In Snello there is only the first, so a name in a signature always gives the protection it looks like it gives: a function that takes a `Celsius` is never handed a bare `f64` by mistake.
- **A new type says what it is where it is declared.** `type Duration i64 impl fmt.Stringer` lists the traits it implements on its declaration, and the compiler checks the list against its methods. A Go type satisfies an interface by having the methods, which a reader learns by reading every method in the package.

The cost is the alias's one use. Go added aliases so that a type could move from one package to another while code still named its old place, for a large program repaired in steps. In Snello, a type that moves is renamed at every use at once, and the compiler finds each use, with an error naming the type. Snello takes that cost so that a name always means one type.
