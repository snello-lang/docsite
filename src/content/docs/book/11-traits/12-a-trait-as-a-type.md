---
title: "11.12. A trait as a type"
description: "A trait's name is also a type: a value of it holds any type that implements the trait, and a call goes to that type's method."
---
A trait's name is also a type. A value of type `Shape` holds a value of any type that implements `Shape`, and a `[]Shape` holds a mix of them:

```snello
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# trait Shape {
# 	func (s ref Self) Area() f64
# 	func (s ref Self) Name() ref string
# 	func (s ref Self) Describe() string {
# 		return fmt.Sprintf("%s with area %.2f", s.Name(), s.Area())
# 	}
# }
#
# trait Named {
# 	var name string
# 	func (n ref Self) Name() ref string { return ref n.name }
# }
#
# struct Circle impl Shape, Named {
# 	r f64
# }
#
# func (c ref Circle) Area() f64 { return math.Pi * c.r * c.r }
#
# struct Rect impl Shape, Named {
# 	w, h f64
# }
#
# func (r ref Rect) Area() f64        { return r.w * r.h }
# func (r ref Rect) Describe() string { return "a rectangle" }
#
# func main() {
mixed := []Shape{Circle{r: 1, name: "circle"}, Rect{w: 2, h: 3, name: "rect"}}
# 	PrintAll(ref mixed)
# }

func PrintAll(xs ref []Shape) {
	for _, x := range xs { fmt.Println(x.Describe()) }
}
```

## Making a trait value

A value of an implementing type becomes a `Shape` wherever a `Shape` is wanted: assigned, passed, returned, or written as an element.

- The value moves into the trait value, or is copied into it when its type is `Copy`.
- The trait value owns it from then on. So a trait value is not `Copy`: it moves as a `string` does, and it is dropped with what it holds.
- A borrow does not become a trait value, since there would be nothing to own.
- Neither does a type that holds a borrow, since the trait value would hide the borrow from [the rules of borrowing](/book/06-borrows/04-the-rules/).
- A trait value cannot be built with a composite literal, `Shape{}`, since it has no fields of its own. It is made from a value.

A type that does not list the trait is refused with the reason:

```snello compile_fail title="blob.snello"
# package main
#
# trait Shape {
# 	func (s ref Self) Area() f64
# }
#
# struct Blob {}
#
func f(b Blob) Shape { return b }                         // ERROR "f returns a Shape, and b is a Blob"
#
# func main() {}
```

## Calling its methods

A trait value has the trait's methods and fields, including the methods of the traits it refines and the defaults. A call goes to the method of the type the value holds: `x.Describe()` on a `Shape` holding a `Rect` runs `Rect`'s `Describe`.

- **The receiver rules are the usual ones.** A `mut` method needs a `mut Shape` or an owned one. A method taking `Self` by value consumes the trait value, as it would consume the type's value.
- **A method written with `Self`** in its parameters or results, such as `Same(o ref Self) bool`, cannot be called through a trait value. The value's own type is not known where the call is written, and the compiler says so.
- **An inherited default or `super`** works through a trait value as it does on the type.

A trait value also satisfies its own trait as a bound, so `TotalArea(ref mixed)` works on a `[]Shape`. The same limit holds: the bound's traits must have no method or field written with `Self`, since the body may reach any of them through the parameter. `Eq<T: Comparable>` refuses two `Comparable` values with `the method Same of Comparable mentions Self`.

A trait value built in an expression and used at once, `Make().Describe()`, is dropped when its statement ends, as any such value is.

## Printing a trait value

A trait value of `Error` or of `fmt.Stringer` prints as its message, through the method of the value it holds ([Errors](/book/17-errors/)). One of `fmt.Formatter` prints as its `Format` writes. A trait value of any other trait cannot be printed yet.

## What it costs

The cost is one allocation when the value is made and one indirect call per method call, and nothing else. The value is a pointer to the owned data and a pointer to a table of the type's methods. The table is built once per type and trait when the program is compiled, with the method each name resolves to for that type.

## Not yet

A value of a refining trait, `Logged`, is not yet usable where a `Shape` is wanted.
