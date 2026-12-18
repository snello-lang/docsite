---
title: "11.7. Trait fields"
description: "A trait may declare fields with var: how a type stores and sets them, how a default reads them, and what the compiler refuses."
---
A trait may declare fields with `var`. Every type implementing the trait stores them, inline, after its own fields, and sets them at construction like any other field:

```snello
# package main
#
# import "fmt"
#
# trait Shape {
# 	func (s ref Self) Area() f64
# }
#
trait Named {
	var name string
	func (n ref Self) Name() string { return n.name.Clone() }
}

struct Circle impl Shape, Named {
	r f64
}
#
# func (c ref Circle) Area() f64 { return 3.0 * c.r * c.r }
#
# struct Rect impl Shape, Named {
# 	w, h f64
# }
#
# func (r ref Rect) Area() f64 { return r.w * r.h }
#
# func main() {
# 	rects := []Rect{{w: 2, h: 3, name: "rect"}, {w: 1, h: 1, name: "square"}}

circles := []Circle{{r: 1, name: "circle"}, {r: 2, name: "big circle"}}
rects[1].name = "unit square"
# 	fmt.Println(circles[1].Name(), rects[1].Name())
# }
```

## Reading a field

Inside the trait's default methods, a value of `Self` has the trait's fields as well as its methods. So `n.name` reads the field of whatever type implements `Named`. So does `x.name` on an `x` of type `T` bounded by `Named`.

A field is a field. Reading a `string` out of a borrowed `Self` moves it, which a borrow does not allow ([At the call site](/book/06-borrows/03-at-the-call-site/)). So the default above clones it, as a method of any struct would have to.

The cheaper getter returns a borrow of the field, tied to the receiver as [Returning a borrow](/book/06-borrows/08-returning-a-borrow/) describes. It is what the [traits example](https://github.com/snello-lang/snello/blob/main/examples/traits/traits.snello) does:

```snello title="getter.snello"
# package main
#
# import "fmt"
#
# trait Named {
# 	var name string
func (n ref Self) Name() ref string { return ref n.name }
# }
#
# struct Tag impl Named {}
#
# func main() {
# 	t := Tag{name: "label"}
# 	fmt.Println(t.Name())
# }
```

## What the compiler refuses

- **An initial value.** A trait field has none: `var name string = "x"` is refused with `a trait field takes no default: the type that implements the trait gives the field its value`. A struct's own fields may declare one ([Default field values](/book/23-default-field-values/)).
- **One name for two places.** Each field name means one place. A type declaring a field that one of its traits also declares is refused at the type's field. Two traits giving one type a field of the same name are refused at the type, since neither could be meant.
- **An enum.** A trait with fields can be implemented only by a struct; an enum has nowhere to store them.
- **A borrow stored through `Self`.** A field whose type puts `Self` inside owned data, `var kids []Self`, is checked again for each implementing type. So a type holding a borrow cannot be stored through it, as it could not be stored in a slice of its own ([The rules](/book/06-borrows/04-the-rules/)).
