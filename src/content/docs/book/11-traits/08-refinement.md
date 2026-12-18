---
title: "11.8. Refinement"
description: "A trait may refine another, written with a colon after its name, and a type that implements it implements the refined trait too."
---
A trait may build on another, written with a colon after its name:

```snello
# package main
#
# import "fmt"
#
# trait Shape {
# 	func (s ref Self) Area() f64
# }
#
trait Solid: Shape {
	func (s ref Self) Volume(h f64) f64
}
#
# struct Rect impl Solid {
# 	w, h f64
# }
#
# func (r ref Rect) Area() f64          { return r.w * r.h }
# func (r ref Rect) Volume(h f64) f64   { return r.Area() * h }
#
# func area(s Shape) f64 { return s.Area() }
#
# func main() {
# 	r := Rect{w: 2, h: 3}
# 	fmt.Println(r.Volume(4), area(r))
# }
```

A type implementing `Solid` must declare `Shape`'s methods as well as `Volume`. It implements `Shape` by doing so: a `Rect impl Solid` can be passed wherever a `Shape` is wanted.

A trait may refine several traits, separated by commas. A trait may not refine itself, directly or through others.
