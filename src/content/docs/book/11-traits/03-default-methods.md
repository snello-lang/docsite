---
title: "11.3. Default methods"
description: "A trait method with a body is a default: what its body may use, and how a type overrides it."
---
A trait method may have a body. It is then a default. A type implementing the trait gets the method without declaring it, and may declare its own instead. The exception is a default whose name is not exported in another package's trait, which [A trait's members across packages](/book/11-traits/04-a-traits-members-across-packages/) covers.

```snello
# package main
#
# import "fmt"
#
trait Shape {
	func (s ref Self) Area() f64
	func (s ref Self) Name() string
	func (s ref Self) Describe() string {
		name := s.Name()
		return fmt.Sprint(name, " with area ", s.Area())
	}
}
#
# func main() {}
```

Inside the body, `s` is a value of `Self`, and `Self` has exactly the trait's methods. `s.Name()` and `s.Area()` are fine, and whatever type implements `Shape` supplies them. Nothing else about `Self` is known. So a value of `Self` moves when passed or assigned, as a value of a type parameter does, unless the trait refines `Copy`.

The body is checked once, when the trait is declared, not once per implementing type. It is checked in the file the trait is declared in, so it sees that file's imports and no other's, as every function of the file does.

A type that declares the method overrides the default:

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
# struct Circle impl Shape {
# 	r f64
# }
#
# func (c ref Circle) Area() f64    { return 3.0 * c.r * c.r }
# func (c ref Circle) Name() string { return "circle" }
#
# struct Rect impl Shape {
# 	w, h f64
# }
#
# func (r ref Rect) Area() f64    { return r.w * r.h }
# func (r ref Rect) Name() string { return "rect" }
func (r ref Rect) Describe() string { return "a rectangle" }
#
# func main() {
# 	circles := []Circle{{r: 1}}
# 	rects := []Rect{{w: 2, h: 3}}
# 	fmt.Println(circles[0].Describe())
# 	fmt.Println(rects[0].Describe())
# }
```

```text
circle with area 3
a rectangle
```

A `Circle impl Shape` with no `Describe` of its own gets the trait's:

- `circles[0].Describe()` prints `circle with area 3`.
- `rects[0].Describe()` prints `a rectangle`.

An override must have the signature the trait gives the method, as a required method must.

A default may also satisfy another trait's requirement. A type implementing both a trait that requires `Name` and one that provides a default `Name` has it.
