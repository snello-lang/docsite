---
title: "11.6. super"
description: "How an override calls the definition it replaces with super, which definition super reaches, and the rules its receiver follows."
---
An override often wants to add to the method it replaces rather than start over. Inside a method, `super.M(args)` calls the next definition of `M` in the resolution order, with the method's own receiver:

```snello
# package main
#
# import "fmt"
#
# trait Shape {
# 	func (s ref Self) Area() f64
# 	func (s ref Self) Name() string
# 	func (s ref Self) Describe() string {
# 		name := s.Name()
# 		return fmt.Sprint(name, " with area ", s.Area())
# 	}
# }
#
trait Loud: Shape {
	func (s ref Self) Describe() string {
		d := super.Describe()
		return "[loud] " + d
	}
}
#
# struct Rect impl Shape {
# 	w, h f64
# }
#
# func (r ref Rect) Area() f64    { return r.w * r.h }
# func (r ref Rect) Name() string { return "rect" }
#
# struct Square impl Shape, Loud {
# 	s f64
# }
#
# func (q ref Square) Area() f64    { return q.s * q.s }
# func (q ref Square) Name() string { return "square" }

func (r ref Rect) Describe() string {
	d := super.Describe()
	return "a rectangle, " + d
}
#
# func main() {
# 	rects := []Rect{{w: 2, h: 3}}
# 	sq := Square{s: 3}
# 	fmt.Println(rects[0].Describe())
# 	fmt.Println(sq.Describe())
# }
```

```text
a rectangle, rect with area 6
[loud] square with area 9
```

## Which definition is next

"Next" is read in the resolution order of the type the method runs for:

- **Inside a type's own method**, the next definition is the first default for `M` among the type's traits. So `Rect`'s `Describe` wraps the one it overrides, and `rects[0].Describe()` prints `a rectangle, rect with area 6`.
- **Inside a trait's default**, it is the first default for `M` after that trait in the type's order. Usually that is a trait the current one refines. So `Loud`'s `Describe` wraps `Shape`'s, and `sq.Describe()` prints `[loud] square with area 9`.

But a type's `impl` list may put another trait's definition between the two, and then `super` reaches that one:

```snello title="gift.snello"
# package main
#
# import "fmt"
#
trait Plain { func (p ref Self) Tag() string { return "plain" } }
trait Fancy: Plain { func (p ref Self) Tag() string { d := super.Tag(); return "fancy " + d } }
trait Noted: Plain { func (p ref Self) Note() string { d := super.Tag(); return "note: " + d } }

struct Gift impl Fancy, Noted { n int }
#
# func main() {
# 	g := Gift{n: 1}
# 	fmt.Println(g.Note())
# }
```

```text
note: fancy plain
```

`Gift`'s order is `Noted`, `Fancy`, `Plain`. `Noted` refines only `Plain`, but `Fancy` stands between them in `Gift`'s order. So `Noted`'s `super.Tag()` is `Fancy`'s `Tag`, whose `super` is `Plain`'s, and `g.Note()` prints `note: fancy plain`.

Had `Noted` defined `Tag` itself, `Gift` would have had two unrelated definitions of it. That is the ambiguity of [Which default a type gets](/book/11-traits/05-which-default-a-type-gets/).

For the call to have one type wherever it lands, every definition of `M` a type can see must agree in signature. The compiler checks this when a refining trait redeclares a method and when a type takes its traits.

## The receiver

`super` stands for the receiver, so [the rules of borrowing](/book/06-borrows/04-the-rules/) apply to it as to `s` or `r`:

- A `mut` method cannot be reached through a `ref` receiver, and the message says so: `super is lent for reading, and this lends it to be changed`.
- A value receiver passed to `super.M()` moves, as it would to `s.M()`.
- A `mut` receiver may call a `ref` default through `super`, as `Square`'s `Grow` does.
- `super` may be written inside a closure in the method, which then captures the receiver.

## What super needs

Which definition is next depends on the type. So the compiler settles it per implementing type when it compiles the default, and the call is direct.

`super` must be followed by a method call, and is defined only inside a method. It needs a definition with a body to reach. `super.M()` is refused in a trait whose refined traits only require `M`, as it is in a type none of whose traits provides a default for `M`.
